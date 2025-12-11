import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { Router } from '@angular/router';
import { Book } from '../models/book';
import { map, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BooksService {
  private url = "https://topshelf-56731-default-rtdb.europe-west1.firebasedatabase.app/books";

  public books:Book[] = [];
  public newBookAdded = false;
  public bookDeleted = false;
  public bookEdited = false;

  constructor(private http:HttpClient, private authService:AuthService, private router:Router) {
    
  }

  public getBooks() {
    return this.http.get<{[key: string]: Book}>(this.url + ".json", {
    }).pipe(
      map((data) => {
        const books:Book[] = [];

        for (let k in data){
          data[k].id = k;
          books.push(data[k]);
        }
        
        return books;
      }),
      tap((data) => {
        this.books = data;
      })
    );
  }

  public getBook (bookId:string) {
    return this.http.get<Book>(this.url + "/" + bookId + ".json").pipe(
      map((data) => {
        const book:Book = new Book;

        book.title = data.title;
        book.pages = data.pages;
        book.isbn = data.isbn;
        book.short_description = data.short_description;
        book.authors = data.authors;
        
        return book;
      })
    )
  }

  public addBook (book:Book) {
    return this.http.post(this.url + ".json", book, {
      params: {
        auth: this.authService.idToken
      } 
    });
  }

  public updateBook (bookId:string, book:Book) {
    return this.http.patch(this.url + "/" + bookId + ".json", book, {
      params: {
        auth: this.authService.idToken
      }
    })
  }

  public deleteBook (id:string) {
    return this.http.delete(this.url + "/" + id + ".json", {
      params: {
        auth: this.authService.idToken
      }
    })
  }
}
