import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-teacher-role-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teacher-role-select.component.html',
  styleUrls: ['./teacher-role-select.component.css']
})
export class TeacherRoleSelectComponent {

  user: any = null;
  classAssigned: any = null;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');

    // ✅ Fetch assigned class
    this.api.getTeacherClass(this.user.id).subscribe({
      next: (res) => {
        if (res.assigned) {
          this.classAssigned = res.class;
        }
      },
      error: () => {}
    });
  }

  goToClassTeacher() {
    if (!this.classAssigned) {
      alert("❌ You are not assigned as a Class Teacher.");
      return;
    }
    this.router.navigate(['/teacher/class-dashboard', this.classAssigned.id]);
  }

  goToSubjectTeacher() {
    this.router.navigate(['/teacher/subject-dashboard']);
  }
}
