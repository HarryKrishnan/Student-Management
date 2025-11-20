import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../services/api.service";

@Component({
  selector: "app-manage-classes",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manage-classes.component.html",
  styleUrls: ["./manage-classes.component.css"],
})
export class ManageClassesComponent implements OnInit {

  classes: any[] = [];
  teachers: any[] = [];
  searchTerm: string = "";
  showAddModal = false;

  subjectList: string[] = [];

  // ✅ Updated class object
  newClass = {
    classNumber: null as number | null,
    division: "",
    classTeacherId: null as number | null,
    subjectTeachers: {} as any
  };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadClasses();
    this.loadTeachers();
  }

  // ✅ Load classes
  loadClasses() {
    this.api.getAllClasses().subscribe({
      next: (res: any) => {
        this.classes = Array.isArray(res) ? res : [];
      },
      error: (err) => console.error("❌ Error loading classes:", err)
    });
  }

  // ✅ Load all teachers + extract subjects
  loadTeachers() {
    this.api.getAllTeachers().subscribe({
      next: (res: any) => {
        this.teachers = res?.teachers || res || [];

        // ✅ Extract unique subjects
        this.subjectList = [
          ...new Set(
            this.teachers.map(t => t.subject).filter(Boolean)
          )
        ];
      },
      error: (err) => console.error("❌ Error loading teachers:", err)
    });
  }

  // ✅ Filter teachers by subject
  getTeachersBySubject(subject: string) {
    return this.teachers.filter(t => t.subject === subject);
  }

  // ✅ Open modal
  openAddModal() {
    this.showAddModal = true;
  }

  // ✅ Close + reset
  closeModal() {
    this.showAddModal = false;
    this.newClass = {
      classNumber: null,
      division: "",
      classTeacherId: null,
      subjectTeachers: {}
    };
  }

  // ✅ Create Class
  createClass() {

    if (!this.newClass.classNumber || !this.newClass.division || !this.newClass.classTeacherId) {
      alert("⚠ Please fill all required fields!");
      return;
    }

    const payload = {
      classNumber: this.newClass.classNumber,
      division: this.newClass.division,
      classTeacherId: this.newClass.classTeacherId,
      subjectTeachers: this.newClass.subjectTeachers
    };

    this.api.createClass(payload).subscribe({
      next: () => {
        alert("✅ Class created successfully");
        this.closeModal();
        this.loadClasses();
        this.loadTeachers();
      },
      error: (err) => {
        console.error("❌ Error adding class:", err);
        alert(err.error?.message || "Error creating class");
      }
    });
  }

  // ✅ Search Filter
  get filteredClasses() {
    const term = this.searchTerm.toLowerCase();

    return this.classes.filter((c: any) => {
      const className = `${c.classNumber}${c.division}`.toLowerCase();
      const teacherName = c.classTeacher?.toLowerCase() || "";
      return className.includes(term) || teacherName.includes(term);
    });
  }
}
