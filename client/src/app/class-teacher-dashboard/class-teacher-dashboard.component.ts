import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';   // ✅ Correct path

@Component({
  selector: 'app-class-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './class-teacher-dashboard.component.html',
  styleUrls: ['./class-teacher-dashboard.component.css'],
})
export class ClassTeacherDashboardComponent implements OnInit {
  
  constructor(
    private router: Router,
    private api: ApiService   // ✅ Works now
  ) {}

  ngOnInit() {
    this.loadTeacherInfo();
  }

  // ====================================
  // PAGE STATE
  // ====================================
  currentView: string = 'overview';
  setView(view: string) { this.currentView = view; }

  // ====================================
  // TEACHER INFO
  // ====================================
  teacherId!: number;
  teacherName: string = '';
  classId!: number;
  className: string = '';
  teacherProfile: any = {};

  isClassTeacher: boolean = false;
  classInfo: any = null;

  loadTeacherInfo() {
    const user = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');
    this.teacherId = user.id;
    this.teacherName = user.name;

    // Use new API to check if this teacher is a class teacher
    this.api.getClassForClassTeacher(this.teacherId).subscribe({
      next: (cls: any) => {
        if (!cls) {
          this.isClassTeacher = false;
          return;
        }
        this.isClassTeacher = true;
        this.classInfo = cls;
        this.classId = cls.id;
        this.className = cls.class_number ? `${cls.class_number}${cls.division}` : (cls.className || '');
        this.teacherProfile = cls.class_teacher_name ? { name: cls.class_teacher_name } : {};

        // ✅ Load Dashboard Data
        this.loadStudents();
        this.loadAttendance();
        this.loadLeaveRequests();
        this.loadEvents();
        this.loadTeacherSubjects();
      },
      error: () => {
        this.isClassTeacher = false;
      }
    });
  }

  // ====================================
  // STUDENTS
  // ====================================
  students: any[] = [];
  totalStudents: number = 0;

  loadStudents() {
    this.api.getStudentsByTeacher(this.teacherId).subscribe((res: any) => {

      this.students = res || [];
      this.totalStudents = this.students.length;
    });
  }

  searchTerm = '';
  get filteredStudents() {
    return this.students.filter(s =>
      s.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  // ====================================
  // ATTENDANCE
  // ====================================
  selectedDate: string = new Date().toISOString().split('T')[0];
  presentToday: number = 0;

  loadAttendance() {
    this.api.getTodayAttendance(this.classId, this.selectedDate)
      .subscribe((res: any) => {
        this.presentToday = res?.presentCount || 0;
      });
  }

  markAllPresent() {
    this.students.forEach(s => s.present = true);
  }

  saveAttendance() {
    const data = {
      classId: this.classId,
      date: this.selectedDate,
      records: this.students.map(s => ({
        studentId: s.id,
        present: s.present,
      })),
    };

    this.api.markAttendance(data).subscribe(() => {
      alert('Attendance saved successfully!');
    });
  }

  // ====================================
  // LEAVE REQUESTS
  // ====================================
  leaveRequests: any[] = [];

  loadLeaveRequests() {
    this.api.getClassLeaveRequests(this.classId).subscribe((res: any) => {
      this.leaveRequests = res || [];
    });
  }

  get pendingLeaves() {
    return this.leaveRequests.filter(l => l.status === 'Pending').length;
  }

  approveLeave(leave: any) {
    this.api.approveLeave(leave.id).subscribe(() => {
      leave.status = 'Approved';
    });
  }

  rejectLeave(leave: any) {
    this.api.rejectLeave(leave.id).subscribe(() => {
      leave.status = 'Rejected';
    });
  }

  // ====================================
  // EVENTS
  // ====================================
  events: any[] = [];
  newEvent = { title: '', date: '', description: '' };

  loadEvents() {
    this.api.getClassEvents(this.classId).subscribe((res: any) => {
      this.events = res || [];
    });
  }

  addEvent() {
    if (!this.newEvent.title || !this.newEvent.date) return;

    const data = {
      classId: this.classId,
      ...this.newEvent,
    };

    this.api.createEvent(data).subscribe((res: any) => {
      this.events.push(res);
      this.newEvent = { title: '', date: '', description: '' };
    });
  }

  deleteEvent(i: number) {
    const id = this.events[i].id;
    this.api.deleteEvent(id).subscribe(() => {
      this.events.splice(i, 1);
    });
  }

  // ====================================
  // SUBJECTS + EXAMS
  // ====================================
  subjectList: string[] = ['All Subjects'];
  studentsMarks: any[] = [];
  subjectsData: any[] = [];

  loadTeacherSubjects() {
    this.api.getTeacherSubjects(this.teacherId).subscribe((res: any) => {
      if (res?.subjects) {
        this.subjectList = ['All Subjects', ...res.subjects];
      }
    });
  }

  // ====================================
  // LOGOUT
  // ====================================
  logout() {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
