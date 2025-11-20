import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js/auto';
import { ApiService } from '../services/api.service';

Chart.register(...registerables);

@Component({
  selector: 'app-student-dashboard',
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class StudentDashboardComponent implements OnInit, AfterViewInit {
  // ==========================================
  // ✅ MAIN PROPERTIES
  // ==========================================
  profile: any = null;
  attendance: any;

  // TEMP DATA (until backend builds)
  allHomeworks: any[] = [];
  allMarks: any[] = [];
  allExams: any[] = [];   // ✅ EVENTS WILL BE ADDED HERE

  // Dynamic subjects
  subjects: string[] = ['All'];
  selectedSubject: string = 'All';

  // Display lists
  displayedHomeworks: any[] = [];
  displayedMarks: any[] = [];
  displayedExams: any[] = [];
  displayedTeacherContact: any;

  // Teachers (temporary)
  subjectTeachers: any[] = [];
  classAdvisor: any;

  // Leave
  pastLeaveRequests: any[] = [];
  isLeaveModalOpen = false;

  // Profile Modal
  isProfileModalOpen = false;

  leaveRequest = {
    reason: '',
    startDate: '',
    endDate: '',
    details: '',
  };

  // Charts
  attendanceChart: any;
  gradesChart: any;

  // Avg grade
  averageGrade = 0;

  schoolNews =
    'Our vision is to foster a learning environment where every student can achieve their full potential. *** Upcoming: Parent-Teacher meetings next Tuesday. ***';

  constructor(private api: ApiService) {}

  // ==========================================
  // ✅ LOAD PROFILE + SUBJECTS + LEAVE HISTORY + EVENTS
  // ==========================================
  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.id) return;

    // ✅ Profile
    this.api.getStudentProfile(user.id).subscribe({
      next: (res) => {
        this.profile = {
          name: res.name,
          class: res.className,
          division: res.division,
          rollNo: res.id,
        };
      },
      error: (err) => console.error('❌ Profile API Error:', err),
    });

    // ✅ Subjects
    this.api.getStudentSubjects(user.id).subscribe({
      next: (subjects: any) =>
        (this.subjects = ['All', ...(Array.isArray(subjects) ? subjects : [])]),
      error: () => (this.subjects = ['All']),
    });

    // ✅ Leave History
    this.loadLeaveHistory();

    // ✅ Events (REAL from backend)
    this.loadStudentEvents(user.id);

    // =======================================================
    // ✅ TEMPORARY STATIC MOCK DATA (Assignments, Marks)
    // =======================================================
    this.attendance = { present: 120, absent: 5 };

    this.classAdvisor = {
      title: 'Class Advisor',
      name: 'Mrs. Anita Sharma',
      email: 'anita.sharma@school.edu',
      mobile: '9876543210',
    };

    this.subjectTeachers = [
      { subject: 'Math', title: 'Math Teacher', name: 'Mr. Rajesh Kumar', email: 'rajesh.k@school.edu', mobile: '9876543211' },
      { subject: 'Science', title: 'Science Teacher', name: 'Ms. Priya Singh', email: 'priya.s@school.edu', mobile: '9876543212' },
      { subject: 'History', title: 'History Teacher', name: 'Mr. David Lee', email: 'david.l@school.edu', mobile: '9876543213' },
      { subject: 'English', title: 'English Teacher', name: 'Ms. Emily White', email: 'emily.w@school.edu', mobile: '9876543214' }
    ];

    this.displayedTeacherContact = this.classAdvisor;

    this.allHomeworks = [
      { subject: 'Math', title: 'Algebra II Worksheet', dueDate: '2025-11-01' },
      { subject: 'Science', title: 'Biology Lab Report', dueDate: '2025-11-05' },
      { subject: 'History', title: 'Renaissance Essay', dueDate: '2025-11-08' },
      { subject: 'Math', title: 'Geometry Proofs', dueDate: '2025-11-10' },
      { subject: 'English', title: 'To Kill a Mockingbird Quiz', dueDate: '2025-11-12' }
    ];

    this.allMarks = [
      { subject: 'Math', score: 88 },
      { subject: 'Science', score: 92 },
      { subject: 'History', score: 78 },
      { subject: 'English', score: 85 }
    ];

    // ✅ Exams no longer needed, replaced by events
    // this.allExams gets overwritten via API

    this.filterDashboard();
    this.calculateAverageGrade();
  }

  // ✅ LOAD LEAVE HISTORY
  loadLeaveHistory() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.id) return;

    this.api.getLeaveHistory(user.id).subscribe({
      next: (res) => (this.pastLeaveRequests = res),
      error: (err) => console.error('❌ Leave load error', err),
    });
  }

  // ✅ LOAD EVENTS FOR STUDENT
  private loadStudentEvents(studentId: number) {
    this.api.getStudentEvents(studentId).subscribe({
      next: (events) => {
        // Convert API event format → student widget format
        this.allExams = events.map((e: any) => ({
          subject: 'Event',
          title: e.title,
          date: e.date
        }));

        this.filterDashboard();
      },
      error: (err) => console.error("❌ Events load error:", err)
    });
  }

  // ==========================================
  // ✅ AFTER VIEW INIT (CHARTS)
  // ==========================================
  ngAfterViewInit() {
    this.createAttendanceChart();
    this.createGradesChart(this.displayedMarks);
  }

  // ==========================================
  // ✅ FILTER DASHBOARD
  // ==========================================
  filterDashboard() {
    this.displayedHomeworks =
      this.selectedSubject === 'All'
        ? this.allHomeworks
        : this.allHomeworks.filter((h) => h.subject === this.selectedSubject);

    this.displayedMarks =
      this.selectedSubject === 'All'
        ? this.allMarks
        : this.allMarks.filter((m) => m.subject === this.selectedSubject);

    // ✅ DO NOT FILTER EVENTS BY SUBJECT
    this.displayedExams = [...this.allExams];

    this.displayedTeacherContact =
      this.selectedSubject === 'All'
        ? this.classAdvisor
        : this.subjectTeachers.find((t) => t.subject === this.selectedSubject) ||
          this.classAdvisor;

    this.calculateAverageGrade();

    if (this.gradesChart) this.createGradesChart(this.displayedMarks);
  }

  // ==========================================
  // ✅ SUBMIT LEAVE (POST)
  // ==========================================
  submitLeaveRequest() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user?.id) return;

    this.api.applyLeave(user.id, this.leaveRequest).subscribe({
      next: () => {
        alert('✅ Leave request submitted');
        this.loadLeaveHistory();
        this.closeLeaveModal();
        this.leaveRequest = { reason: '', startDate: '', endDate: '', details: '' };
      },
      error: () => alert('❌ Error submitting leave'),
    });
  }

  // ==========================================
  // ✅ MODALS
  // ==========================================
  openLeaveModal() { this.isLeaveModalOpen = true; }
  closeLeaveModal() { this.isLeaveModalOpen = false; }
  toggleProfileModal() { this.isProfileModalOpen = !this.isProfileModalOpen; }

  // ==========================================
  // ✅ LOGOUT
  // ==========================================
  logout() {
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  // ==========================================
  // ✅ AVERAGE GRADE
  // ==========================================
  calculateAverageGrade() {
    if (!this.displayedMarks.length) return;
    const sum = this.displayedMarks.reduce((a, b) => a + b.score, 0);
    this.averageGrade = sum / this.displayedMarks.length;
  }

  // ==========================================
  // ✅ CHARTS
  // ==========================================
  createAttendanceChart() {
    if (!this.attendance) return;
    const ctx = document.getElementById('attendancePieChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.attendanceChart) this.attendanceChart.destroy();

    this.attendanceChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Present', 'Absent'],
        datasets: [{
          data: [this.attendance.present, this.attendance.absent],
          backgroundColor: ['#68d3b1', '#fde8e8'],
          borderColor: '#ffffff',
          borderWidth: 4,
        }]
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  createGradesChart(data: any[]) {
    if (!data) return;
    const ctx = document.getElementById('gradesBarChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.gradesChart) this.gradesChart.destroy();

    this.gradesChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map((m) => m.subject),
        datasets: [{
          data: data.map((m) => m.score),
          backgroundColor: [
            'rgba(138, 99, 210, 0.7)',
            'rgba(104, 211, 177, 0.7)',
            'rgba(255, 179, 102, 0.7)',
            'rgba(130, 177, 255, 0.7)',
          ],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, max: 100 } },
      }
    });
  }
}
