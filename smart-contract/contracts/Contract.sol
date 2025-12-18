// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

// BookStore smart contract
contract BookStore {
    // Book data structure
    struct Book {
        string bookId; // Unique book identifier
        string title; // Book title
        uint256 price; // Price in Wei
        uint256 royalty; // Royalty percentage
        uint256 totalSales; // Total number of sales
        bool isActive; // Book availability status
        address payable author; // Book author address
    }

    // License data structure
    struct License {
        string bookId; // Book identifier
        address licensee; // Buyer address
        uint256 purchasedDate; // Purchase timestamp
        bool isActive; // License status
    }

    // Total number of minted books
    uint256 public bookCount;

    // Store books by bookId
    mapping(string => Book) public books;

    // Store licenses per user
    mapping(address => License[]) public userLicenses;

    // Check if a book exists
    mapping(string => bool) public bookExists;

    // Track user access to books
    mapping(address => mapping(string => bool)) public hasAccess;

    // Events
    event BookMinted(
        string indexed bookId,
        address indexed author,
        string title,
        uint256 price,
        uint256 royalty
    );
    event BookUpdated(
        string indexed bookId,
        address indexed author,
        string title,
        uint256 price,
        uint256 royalty
    );
    event BookPurchased(
        string indexed bookId,
        address indexed buyer,
        uint256 price
    );
    event RoyaltyPaid(
        string indexed bookId,
        address indexed author,
        uint256 amount
    );
    event BookDeactivated(string indexed bookId);

    /**
     * Mint a new book
     */
    function mintBook(
        string memory _title,
        uint256 _price,
        uint256 _royalty,
        string memory _bookId
    ) public {
        // Validate inputs
        require(!bookExists[_bookId], "Book ID already exists");
        require(_royalty <= 100, "Royalty cannot exceed 100%");
        require(_price > 0, "Price must be greater than 0");
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_bookId).length > 0, "Book ID cannot be empty");

        // Increment book count
        bookCount++;

        // Create and store book
        books[_bookId] = Book({
            bookId: _bookId,
            title: _title,
            price: _price,
            royalty: _royalty,
            totalSales: 0,
            isActive: true,
            author: payable(msg.sender)
        });

        // Mark book as existing
        bookExists[_bookId] = true;

        // Grant author access to their book
        hasAccess[msg.sender][_bookId] = true;

        emit BookMinted(_bookId, msg.sender, _title, _price, _royalty);
    }

    /**
     * Purchase a book license
     */
    function purchaseBook(string memory _bookId) public payable {
        Book storage book = books[_bookId];

        // Validate purchase conditions
        require(bookExists[_bookId], "Book does not exist");
        require(book.isActive, "Book is not active");
        require(msg.value >= book.price, "Insufficient payment");
        require(!hasAccess[msg.sender][_bookId], "You already own this book");
        require(msg.sender != book.author, "Author cannot purchase own book");

        // Calculate royalty and platform fee
        uint256 royaltyAmount = (msg.value * book.royalty) / 100;

        // Pay royalty to author
        (bool successAuthor, ) = book.author.call{value: royaltyAmount}("");
        require(successAuthor, "Royalty transfer failed");

        // Update sales count
        book.totalSales++;

        // Create license for buyer
        userLicenses[msg.sender].push(
            License({
                bookId: _bookId,
                licensee: msg.sender,
                purchasedDate: block.timestamp,
                isActive: true
            })
        );

        // Grant access to buyer
        hasAccess[msg.sender][_bookId] = true;

        emit BookPurchased(_bookId, msg.sender, book.price);
        emit RoyaltyPaid(_bookId, book.author, royaltyAmount);

        // Refund excess ETH if overpaid
        if (msg.value > book.price) {
            (bool refundSuccess, ) = payable(msg.sender).call{
                value: msg.value - book.price
            }("");
            require(refundSuccess, "Refund failed");
        }
    }

    /**
     * Get licenses of the caller
     */
    function getLicenses() public view returns (License[] memory) {
        return userLicenses[msg.sender];
    }

    /**
     * Get licenses of a specific user
     */
    function getUserLicenses(
        address _user
    ) public view returns (License[] memory) {
        return userLicenses[_user];
    }

    /**
     * Check user access to a book
     */
    function checkAccess(
        address _user,
        string memory _bookId
    ) public view returns (bool) {
        return hasAccess[_user][_bookId];
    }

    /**
     * Deactivate a book (author only)
     */
    function deactivateBook(string memory _bookId) public {
        Book storage book = books[_bookId];

        require(bookExists[_bookId], "Book does not exist");
        require(book.author == msg.sender, "Only author allowed");
        require(book.isActive, "Book already inactive");

        book.isActive = false;
        emit BookDeactivated(_bookId);
    }

    /**
     * Reactivate a book (author only)
     */
    function reactivateBook(string memory _bookId) public {
        Book storage book = books[_bookId];

        require(bookExists[_bookId], "Book does not exist");
        require(book.author == msg.sender, "Only author allowed");
        require(!book.isActive, "Book already active");

        book.isActive = true;
    }

    /**
     * Update book details (author only)
     */
    function updateBook(
        string memory _bookId,
        string memory _newTitle,
        uint256 _newPrice
    ) public {
        Book storage book = books[_bookId];

        require(bookExists[_bookId], "Book does not exist");
        require(book.author == msg.sender, "Only author allowed");
        require(_newPrice > 0, "Invalid price");

        book.title = _newTitle;
        book.price = _newPrice;

        emit BookUpdated(
            book.bookId,
            book.author,
            book.title,
            book.price,
            book.royalty
        );
    }

    /**
     * Get book details
     */
    function getBook(string memory _bookId) public view returns (Book memory) {
        require(bookExists[_bookId], "Book does not exist");
        return books[_bookId];
    }

    /**
     * Get contract ETH balance
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }

    // Contract owner (platform)
    address public owner;

    // Set contract deployer as owner
    constructor() {
        owner = msg.sender;
    }

    /**
     * Withdraw platform fees (owner only)
     */
    function withdraw() public {
        require(msg.sender == owner, "Only owner allowed");

        uint256 balance = address(this).balance;
        require(balance > 0, "No funds");

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdraw failed");
    }

    // Allow contract to receive ETH
    receive() external payable {}
    fallback() external payable {}
}
