import { Component } from '@angular/core';
import { Book } from '../../../models/book';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BooksService } from '../../../services/books-service';
import { AuthService } from '../../../services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-list-books',
  imports: [CommonModule, FormsModule],
  templateUrl: './list-books.html',
  styleUrl: './list-books.css',
})
export class ListBooks {
  public books:Book[] = [];
  public booksList:Book[] = [];
  public isLoading = false;
  public isError = false;
  public errorMessage = "";
  public isLoggedIn = false;

  public filterTitle = '';
  public filterISBN = '';

  constructor (public booksService:BooksService, private authService:AuthService, private router:Router) {
    this.loadBooks();

    if (this.authService.idToken=="") {
      this.isLoggedIn = false;
    } else {
      this.isLoggedIn = true;
    }

    authService.onLoginStatusChanged.subscribe( () => {
      if (this.authService.idToken=="") {
        this.isLoggedIn = false;
      } else {
        this.isLoggedIn = true;
      }     
    })
  }

  public loadBooks() {
    this.isLoading = true;
    this.booksService.getBooks().subscribe({
      next: (data) => {
        const sortedData = data.sort((a, b) => a.title.localeCompare(b.title));
        this.books = sortedData
        this.booksList = sortedData;
        this.isLoading = false;
      },
      error: (data) => {
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = "An error occurred when loading data."
      }
    })
  }

  public filterBooks() {
    if (this.filterTitle !== '') {
      this.books = this.booksList.filter( (c) => (this.normalizeAndSearch(c.title, this.filterTitle)) );
    } else {
      this.books = this.booksList;
    }

    if(this.filterISBN !== '') {
      this.books = this.books.filter( (c) => (c.isbn?.includes(this.filterISBN)) );
    }
  }

  private normalizeSearchString(str:string): string {
    const map: Record<string, string> = {
        'ą': 'a', 'č': 'c', 'ę': 'e', 'ė': 'e', 'į': 'i',
        'š': 's', 'ų': 'u', 'ū': 'u', 'ž': 'z',
        'Ą': 'A', 'Č': 'C', 'Ę': 'E', 'Ė': 'E', 'Į': 'I',
        'Š': 'S', 'Ų': 'U', 'Ū': 'U', 'Ž': 'Z'
    };

    return str.toLowerCase().replace(/[ąčęėįšųūžĄČĘĖĮŠŲŪŽ]/g, match => map[match]);
  }

  private normalizeAndSearch(str:string|null, filterStr:string) {
    if (str != null && filterStr != null) {
      const normalizedStr = this.normalizeSearchString(str);
      const normalizedFilterStr = this.normalizeSearchString(filterStr);

      return normalizedStr.includes(normalizedFilterStr);
    }
    
    return 0;
  }

  public editBook(id:string) {
    this.router.navigate(["/edit", id]);
  }

  public deleteBook(id:string) {
    this.booksService.deleteBook(id).subscribe({
        next:() => {
          this.loadBooks();
          this.toggleDeletedBookAlert(true);
          setTimeout(() => {
            this.toggleDeletedBookAlert(false);
          }, 5000);
        },
        error:() => {
          this.isError = true;
          this.toggleDeletedBookAlert(false);
          this.isLoading = false;
          this.errorMessage = "An error occurred when deleting book.";         
        }
      }
    );
  }

  public toggleDeletedBookAlert(state:boolean) {
    this.booksService.bookDeleted = state;
  }
}
