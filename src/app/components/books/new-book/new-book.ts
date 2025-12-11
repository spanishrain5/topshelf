import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { BooksService } from '../../../services/books-service';
import { Router } from '@angular/router';
import { map, Observable } from 'rxjs';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-new-book',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './new-book.html',
  styleUrl: './new-book.css'
})
export class NewBook {

  public newBookForm:FormGroup;
  public isLoading = false;
  public isError = false;
  public errorMessage = "";

  constructor(private booksService:BooksService, private router:Router, private authService:AuthService) {
    if (authService.idToken == "") {
      router.navigate(["/"]);
    }

    this.newBookForm = new FormGroup({
      'title':new FormControl(null, [Validators.required, Validators.minLength(2), Validators.maxLength(120)], []),
      'pages':new FormControl(null, [Validators.required, Validators.pattern('^[0-9]+$')], []),
      'isbn':new FormControl(null, [Validators.required, Validators.pattern('^[0-9]+$'), Validators.minLength(10), Validators.maxLength(13)], [NewBook.createUniqueISBNValidator(booksService)]),
      'short_description':new FormControl(null, [Validators.required], []),
      'authors':new FormArray([
        new FormGroup({
          'name':new FormControl(null, [Validators.required], []),
          'surname':new FormControl(null, [Validators.required], [])
        })
      ])
    });
  }

  static createUniqueISBNValidator(booksService:BooksService) {
    return (control: AbstractControl): Promise<ValidationErrors | null> | Observable<ValidationErrors | null> => {
      return booksService.getBooks().pipe( 
          map((data) => {
            if (data.some(c => c.isbn == control.value)) {
              return{ error: "A book with this ISBN already exists" };
            } else {
              return null;
            }            
        })
      );
    }
  }

  public submitForm() {
    const formValue = this.newBookForm.value;

    this.isLoading = true;
    this.isError = false;

    this.booksService.addBook(formValue).subscribe({
        next:() => {
          this.isLoading = false;
          this.router.navigate(['']);
          this.toggleNewBookAlert(true);
          setTimeout(() => {
            this.toggleNewBookAlert(false);
          }, 5000);
        },
        error:() => {
          this.isError = true;
          this.toggleNewBookAlert(false);
          this.isLoading = false;
          this.errorMessage = "An error occurred when uploading data to the server.";         
        }
      }
    );
  }

  public trackByIndex(index: number): number {
    return index;
  }

  get authors() {
    return this.newBookForm.get('authors') as FormArray
  }

  public addAuthorField(){
    (this.newBookForm.get('authors') as FormArray).push(
      new FormGroup({
          name: new FormControl(null),
          surname: new FormControl(null),
      })
    )
  }

  public removeAuthorField(){
    (this.newBookForm.get('authors') as FormArray).removeAt(-1)
  }

  public toggleNewBookAlert(state:boolean) {
    this.booksService.newBookAdded = state;
  }
}

