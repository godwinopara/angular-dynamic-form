import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableDataSource } from '@angular/material/table';
import { IRecords } from '../../models/record.model';
import { RecordsService } from '../../services/records.service';
import { exportToExcel } from '../../utils/exportToExcel';

@Component({
  selector: 'app-record-table',
  imports: [
    FormsModule,
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule,
    MatChipsModule,
  ],
  templateUrl: './record-table.component.html',
  styleUrl: './record-table.component.css',
})
export class RecordTableComponent {
  constructor() {
    effect(() => {
      const newData = this.records();
      this.dataSource.data = newData;
      this.applyFilters();
    });
  }

  private recordService = inject(RecordsService);

  records = this.recordService.getRecords();
  filteredRecords = signal<IRecords[]>([]);

  // Form Properties
  filterControl = new FormControl('');
  startDateControl = new FormControl('');
  endDateControl = new FormControl('');

  dataSource = new MatTableDataSource<IRecords>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.data = this.records();
    this.filteredRecords.set(this.records());

    // Subscribe to all filter changes
    this.filterControl.valueChanges.subscribe(() => this.applyFilters());
    this.startDateControl.valueChanges.subscribe(() => this.applyFilters());
    this.endDateControl.valueChanges.subscribe(() => this.applyFilters());
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  displayedColumns: string[] = [
    'fullName',
    'amount',
    'phoneNumber',
    'profilePicture',
    'dateSubmitted',
  ];

  private normalize = (date: Date) => {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy.getTime();
  };

  downloadExcel() {
    exportToExcel(this.filteredRecords(), 'filtered-records');
  }

  applyFilters() {
    const filterText = this.filterControl.value || '';
    const startDate = this.startDateControl.value || '';
    const endDate = this.endDateControl.value || '';

    const filtered = this.records().filter((record) => {
      const matchesText =
        filterText === '' ||
        record.fullName.toLowerCase().includes(filterText.toLowerCase()) ||
        record.phoneNumber.includes(filterText);

      const recordDate = this.normalize(new Date(record.dateSubmitted));
      const matchesStart =
        startDate === '' || recordDate >= this.normalize(new Date(startDate));
      const matchesEnd =
        endDate === '' || recordDate <= this.normalize(new Date(endDate));

      return matchesText && matchesStart && matchesEnd;
    });

    this.dataSource.data = filtered;
    this.filteredRecords.set(filtered);
  }
}
