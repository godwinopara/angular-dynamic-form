import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';
import { RecordsService } from '../../services/records.service';
import { IRecords } from '../../models/record.model';

@Component({
  selector: 'app-form',
  imports: [ReactiveFormsModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css',
})
export class FormComponent {

  // Injections
  private recordService = inject(RecordsService);
  private _snackBar = inject(MatSnackBar);

  // Properties
  profilePreview: string | ArrayBuffer | null = null;
  horizontalPosition: MatSnackBarHorizontalPosition = 'center';
  verticalPosition: MatSnackBarVerticalPosition = 'top';


  // Form Validations
  protected recordForm = new FormGroup({
    fullName: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[a-zA-Z ]+$/),
    ]),
    amount: new FormControl('', [Validators.required, Validators.min(0.01)]),
    phoneNumber: new FormControl('', [
      Validators.required,
      Validators.pattern(/^0\d{10}$/),
    ]),
    profilePicture: new FormControl(null, Validators.required),
  });

  // File change handler
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file && ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      this.recordForm.patchValue({ profilePicture: file });
      this.profilePreview = URL.createObjectURL(file)
    } else {
      alert('Only .jpg, .jpeg, .png files allowed!');
    }
  }

  openSnackBar() {
    this._snackBar.open('New Record Add Successfully', 'Dismiss', {
      horizontalPosition: this.horizontalPosition,
      verticalPosition: this.verticalPosition,
      duration: 3000
    });
  }

  // Submit form
  submitForm() {
    if (this.recordForm.valid) {
      const formValue = this.recordForm.value;

      const record: IRecords = {
        fullName: formValue.fullName ?? '',
        amount: Number(formValue.amount ?? 0),
        phoneNumber: formValue.phoneNumber ?? '',
        profilePicture: formValue.profilePicture ? URL.createObjectURL(formValue.profilePicture): '',
        dateSubmitted: new Date().toISOString(),
      };

      this.recordService.addRecords(record);
      
      this.recordForm.reset();
      this.openSnackBar();
      this.profilePreview = null;

    }
  }
}
