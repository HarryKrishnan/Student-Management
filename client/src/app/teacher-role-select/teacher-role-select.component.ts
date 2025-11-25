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
  isClassTeacher: boolean = false;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');

    // Check if this teacher is a class teacher
    this.api.getClassForClassTeacher(this.user.id).subscribe({
      next: (cls: any) => {
        if (cls && cls.id) {
          this.classAssigned = cls;
          this.isClassTeacher = true;
        } else {
          this.classAssigned = null;
          this.isClassTeacher = false;
        }
      },
      error: () => {
        this.classAssigned = null;
        this.isClassTeacher = false;
      }
    });
  }

  goToClassTeacher() {
    if (!this.isClassTeacher || !this.classAssigned) {
      alert("❌ You are not assigned as a Class Teacher.");
      return;
    }
    // Redirect to the class teacher dashboard for the assigned class
    this.router.navigate(['/class-teacher-dashboard', this.classAssigned.id]);
  }

  goToSubjectTeacher() {
    this.router.navigate(['/teacher/subject-dashboard']);
  }
}
