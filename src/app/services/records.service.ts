import { Injectable, signal} from '@angular/core';
import { IRecords } from '../models/record.model';

@Injectable({
  providedIn: 'root'
})
export class RecordsService {
  private records = signal<IRecords[]>([]);

  getRecords () {
    return this.records
  }

  addRecords (record: IRecords) {
    this.records.update((records) => [...records, record])
  }
}
