import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;
import type { Signer } from "ethers";

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}

describe("Library Contract", function () {
  let Library: any;
  let library: any;
  let owner: Signer;

  const NUM_UNFINISHED_BOOK = 5;
  const NUM_FINISHED_BOOK = 3;

  type Book = {
    name: string;
    year: string;
    author: string;
    finished: boolean;
  };

  let unfinishedBookList: Book[] = [];
  let finishedBookList: Book[] = [];

  function verifyBookList(booksFromChain: any[], bookList: Book[]) {
    expect(booksFromChain.length).to.equal(bookList.length);
    for (let i = 0; i < bookList.length; i++) {
      const onchain = booksFromChain[i];
      const local = bookList[i];
      const onchainName = onchain?.name ?? onchain?.[0];
      const onchainYear =
        (onchain?.year ?? onchain?.[1])?.toString?.() ??
        String(onchain?.year ?? onchain?.[1]);
      const onchainAuthor = onchain?.author ?? onchain?.[2];

      expect(onchainName).to.equal(local.name);
      expect(onchainYear).to.equal(local.year.toString());
      expect(onchainAuthor).to.equal(local.author);
    }
  }

  beforeEach(async function () {
    [owner] = await ethers.getSigners();
    Library = await ethers.getContractFactory("Library");
    library = await Library.deploy();

    if (library.waitForDeployment) {
      await library.waitForDeployment(); // ethers v6
    } else {
      await library.deployed(); // ethers v5
    }

    unfinishedBookList = [];
    finishedBookList = [];

    // Seed unfinished books
    for (let i = 0; i < NUM_UNFINISHED_BOOK; i++) {
      const book: Book = {
        name: getRandomInt(1, 100).toString(),
        year: getRandomInt(1900, 2024).toString(),
        author: getRandomInt(1, 100).toString(),
        finished: false,
      };
      await library.addBook(book.name, book.year, book.author, book.finished);
      unfinishedBookList.push(book);
    }

    // Seed finished books
    for (let i = 0; i < NUM_FINISHED_BOOK; i++) {
      const book: Book = {
        name: getRandomInt(1, 100).toString(),
        year: getRandomInt(1900, 2024).toString(),
        author: getRandomInt(1, 100).toString(),
        finished: true,
      };
      await library.addBook(book.name, book.year, book.author, book.finished);
      finishedBookList.push(book);
    }
  });

  describe("Add Book", function () {
    it("Should add a book to the library", async function () {
      const book: Book = {
        name: getRandomInt(1, 100).toString(),
        year: getRandomInt(1900, 2024).toString(),
        author: getRandomInt(1, 100).toString(),
        finished: false,
      };

      const ownerAddr = await (owner as any).getAddress();
      const expectedId = NUM_FINISHED_BOOK + NUM_UNFINISHED_BOOK;

      await expect(
        library.addBook(book.name, book.year, book.author, book.finished)
      )
        .to.emit(library, "BookAdded")
        .withArgs(ownerAddr, expectedId);
    });
  });

  describe("Get Books", function () {
    it("Should return all unfinished books", async function () {
      const getUnfinished =
        library.getUnfinishedBooks ?? library.getunfinishedBooks ?? library.getUnfinishedBook;
      const booksFromChain = await getUnfinished.call(library);
      expect(booksFromChain.length).to.equal(NUM_UNFINISHED_BOOK);
      verifyBookList(booksFromChain, unfinishedBookList);
    });

    it("Should return all finished books", async function () {
      const getFinished =
        library.getFinishedBooks ?? library.getfinishedBooks ?? library.getFinishedBook;
      const booksFromChain = await getFinished.call(library);
      expect(booksFromChain.length).to.equal(NUM_FINISHED_BOOK);
      verifyBookList(booksFromChain, finishedBookList);
    });
  });

  describe("set finished", function () {
    it("Should set a book as finished", async function () {
      const BOOK_ID = 0;
      const BOOK_FINISHED = true;

      await expect(library.setFinished(BOOK_ID, BOOK_FINISHED))
        .to.emit(library, "BookFinished")
        .withArgs(BOOK_ID, BOOK_FINISHED);
    });
  });
});
