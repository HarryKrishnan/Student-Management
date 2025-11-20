import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

type AttendanceRow = {
  id: number;
  date: string;               // ISO date string
  status: 'Present' | 'Absent';
  className: string;
  division: string;
  student?: { id: number; name: string; className?: string; division?: string };
  teacher?: { id: number; name: string };
};

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css']
})
export class AttendanceComponent implements OnInit {

  attendance: AttendanceRow[] = [];

  search = '';
  classFilter = 'all';
  divisionFilter = 'all';
  statusFilter = 'all';
  dateFrom = '';
  dateTo = '';

  classes: string[] = [];
  divisions: string[] = ['A', 'B', 'C', 'D', 'E'];

  loading = false;
  error: string | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.fetchAttendance();
  }

  fetchAttendance() {
    this.loading = true;
    this.error = null;

    this.api.getAllAttendance().subscribe({
      next: (res) => {
        console.log("✅ Attendance API:", res);

        // ✅ FIXED: backend returns { message:'...', data:[...] }
        this.attendance = res.data || [];

        // ✅ Build class dropdown list
        const classSet = new Set<string>();
        this.attendance.forEach(r => {
          classSet.add(r.className || r.student?.className || '');
        });

        this.classes = Array.from(classSet).filter(c => c !== '').sort();
      },
      error: (err) => {
        console.error('❌ Attendance fetch error', err);
        this.error = err.error?.message || 'Failed to fetch attendance.';
      },
      complete: () => (this.loading = false),
    });
  }

  clearFilters() {
    this.search = '';
    this.classFilter = 'all';
    this.divisionFilter = 'all';
    this.statusFilter = 'all';
    this.dateFrom = '';
    this.dateTo = '';
  }

  get filtered(): AttendanceRow[] {
    let rows = [...this.attendance];

    const norm = (s: any) => (s ?? '').toString().toLowerCase();

    if (this.search.trim()) {
      const q = norm(this.search);
      rows = rows.filter(r => norm(r.student?.name).includes(q));
    }

    if (this.classFilter !== 'all') {
      rows = rows.filter(r => (r.className || r.student?.className) === this.classFilter);
    }

    if (this.divisionFilter !== 'all') {
      rows = rows.filter(r => (r.division || r.student?.division) === this.divisionFilter);
    }

    if (this.statusFilter !== 'all') {
      rows = rows.filter(r => r.status === this.statusFilter);
    }

    if (this.dateFrom) {
      const from = new Date(this.dateFrom);
      rows = rows.filter(r => new Date(r.date) >= from);
    }

    if (this.dateTo) {
      const to = new Date(this.dateTo);
      to.setHours(23, 59, 59, 999);
      rows = rows.filter(r => new Date(r.date) <= to);
    }

    rows.sort((a, b) => +new Date(b.date) - +new Date(a.date));

    return rows;
  }

  get presentCount() {
    return this.filtered.filter(r => r.status === 'Present').length;
  }

  get absentCount() {
    return this.filtered.filter(r => r.status === 'Absent').length;
  }

  get totalCount() {
    return this.filtered.length;
  }
}
