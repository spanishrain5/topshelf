import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { BooksService } from '../../../services/books-service';
import { Router, ActivatedRoute } from '@angular/router';
import { Book } from '../../../models/book';
import { map, Observable } from 'rxjs';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-edit-book',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './edit-book.html',
  styleUrl: './edit-book.css'
})
export class EditBook implements OnInit{

  public editBookForm:FormGroup;
  public isLoading = false;
  public isError = false;
  public errorMessage = "";
  private bookId!: string;
  public currentISBN = "";

  constructor(private booksService:BooksService, private router:Router, private route:ActivatedRoute, private authService:AuthService) {
    if (authService.idToken == "") {
      router.navigate(["/"]);
    }

    this.editBookForm = new FormGroup({
      'title':new FormControl(null, [Validators.required, Validators.minLength(2), Validators.maxLength(120)], []),
      'pages':new FormControl(null, [Validators.required, Validators.pattern('^[0-9]+$')], []),
      'isbn':new FormControl(null, [Validators.required, Validators.pattern('^[0-9]+$'), Validators.minLength(10), Validators.maxLength(13)], [EditBook.createUniqueISBNValidator(booksService, this)]),
      'short_description':new FormControl(null, [Validators.required], []),
      'authors':new FormArray([
        new FormGroup({
          'name':new FormControl(null, [Validators.required], []),
          'surname':new FormControl(null, [Validators.required], [])
        })
      ])
    });
  }

  ngOnInit() {
    this.isLoading = true;

    this.bookId = this.route.snapshot.paramMap.get("id") as string;

    this.booksService.getBook(this.bookId).subscribe({
        next: (book) => {
          this.fillForm(book);
          this.isLoading = false;
        },
        error: (err) => {
          console.log(err);
          this.isError = true;
          this.errorMessage = 'An error occurred when loading book data from server.';
          this.isLoading = false;
        }
    })
  }

  static createUniqueISBNValidator(booksService:BooksService, editBook:EditBook) {
    return (control: AbstractControl): Promise<ValidationErrors | null> | Observable<ValidationErrors | null> => {
      return booksService.getBooks().pipe( 
          map((data) => {
            if (data.some(c => (c.isbn == control.value && control.value != editBook.currentISBN))) {
              return{ error: "A book with this ISBN already exists" };
            } else {
              return null;
            }            
        })
      );
    }
  }

  private fillForm(book:Book) {
    this.editBookForm.patchValue({
      title: book.title,
      pages: book.pages,
      isbn: book.isbn,
      short_description: book.short_description
    });

    this.currentISBN = book.isbn;

    this.authors.clear();
    if (book.authors && book.authors.length > 0) {
      book.authors.forEach((a) => this.addAuthorField(a));
    } else {
      this.addAuthorField();
    }
  }

  public submitForm() {
    const formValue = this.editBookForm.value;

    this.isLoading = true;
    this.isError = false;

    this.booksService.updateBook(this.bookId, formValue).subscribe({
        next:() => {
          this.isLoading = false;
          this.router.navigate(['']);
          this.toggleEditedBookAlert(true);
          setTimeout(() => {
            this.toggleEditedBookAlert(false);
          }, 5000);
        },
        error:() => {
          this.isError = true;
          this.toggleEditedBookAlert(false);
          this.isLoading = false;
          this.errorMessage = "An error occurred when saving book data changes.";         
        }
      }
    );
  }

  public trackByIndex(index: number): number {
    return index;
  }

  get authors() {
    return this.editBookForm.get('authors') as FormArray
  }

  public addAuthorField(author?: { name: string; surname: string }): void {
    this.authors.push(
      new FormGroup({
        name: new FormControl(author?.name ?? null, [Validators.required]),
        surname: new FormControl(author?.surname ?? null, [Validators.required])
      })
    );
  }

  public removeAuthorField(){
    (this.editBookForm.get('authors') as FormArray).removeAt(-1)
  }

  public toggleEditedBookAlert(state:boolean) {
    this.booksService.bookEdited = state;
  }
}

