import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-subjects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subjects.component.html',
  styleUrls: ['./subjects.component.css']
})
export class SubjectsComponent implements OnInit {

  subjects: any[] = [];
  teachers: any[] = [];

  // ✅ All classes
  classes: string[] = ['10A', '10B', '9A', '9B', '8A', '8B'];

  // ✅ Subject dropdown list
  subjectList: string[] = [
    "English", "Hindi", "Maths", "Science", "Social Studies",
    "Physics", "Chemistry", "Biology", "Computer"
  ];

  // ✅ New subject data
  newSubject = {
    name: '',
    teacherId: '',
    className: ''
  };

  message: string | null = null;
  error: string | null = null;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.fetchSubjects();
    this.fetchTeachers();
  }

  /* ✅ Fetch subjects with teacher info */
  fetchSubjects() {
    this.api.getAllSubjects().subscribe({
      next: (res) => (this.subjects = res.subjects),
      error: (err) => console.error("❌ Error fetching subjects", err)
    });
  }

  /* ✅ Fetch all teachers */
  fetchTeachers() {
    this.api.getAllUsers().subscribe({
      next: (res) => {
        this.teachers = res.users.filter((u: any) => u.role === 'teacher');
      },
      error: (err) => console.error("❌ Error fetching teachers", err)
    });
  }

  /* ✅ Filter teachers based on selected subject */
  get filteredTeachers() {
    if (!this.newSubject.name) return this.teachers;

    return this.teachers.filter((t: any) => t.subject === this.newSubject.name);
  }

  /* ✅ Filter classes so duplicate subject-class combos cannot be added */
  get filteredClasses() {
    if (!this.newSubject.name) return this.classes;

    return this.classes.filter(c =>
      !this.subjects.some(s =>
        s.name === this.newSubject.name && s.className === c
      )
    );
  }

  /* ✅ Add Subject */
  addSubject() {
    this.error = null;
    this.message = null;

    if (!this.newSubject.name || !this.newSubject.teacherId || !this.newSubject.className) {
      this.error = "All fields are required!";
      return;
    }

    this.api.createSubject(this.newSubject).subscribe({
      next: (res) => {
        this.message = res.message;
        this.fetchSubjects();
        this.newSubject = { name: '', teacherId: '', className: '' };
      },
      error: (err) => {
        this.error = err.error?.message || "Error adding subject";
      }
    });
  }

  /* ✅ Delete Subject */
  deleteSubject(id: number) {
    this.api.deleteSubject(id).subscribe({
      next: () => this.fetchSubjects(),
      error: (err) => console.error("❌ Error deleting subject", err)
    });
  }
}
