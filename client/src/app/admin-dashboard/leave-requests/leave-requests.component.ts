import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-leave-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leave-requests.component.html',
  styleUrls: ['./leave-requests.component.css'],
})
export class LeaveRequestsComponent implements OnInit {

  leaveFilter = 'students'; // default tab

  // ✅ REAL Student Leave Requests (from backend)
  studentLeaves: any[] = [];

  // ✅ Optional teacher data (COMMENTED for now)
  /*
  teacherList = ['Riya', 'John', 'Anu', 'Manoj'];
  teacherLeaves = [
    { 
      name: 'Ms. Priya', 
      from: '2025-10-30', 
      to: '2025-11-01', 
      reason: 'Medical Leave', 
      substitute: '', 
      status: 'Pending' 
    }
  ];
  */

  constructor(private api: ApiService) { }

  // ============================
  // ✅ Load Student Leave List
  // ============================
  ngOnInit(): void {
    this.loadStudentLeaves();
  }

  loadStudentLeaves() {
    this.api.getAllLeaveRequests().subscribe({
      next: (res: any) => {
        console.log('Leave Requests API Response:', res);

        // Handle both response formats
        if (res.leaves) {
          this.studentLeaves = res.leaves;
        } else if (Array.isArray(res)) {
          this.studentLeaves = res;
        } else {
          this.studentLeaves = [];
        }
      },
      error: () => {
        console.log("❌ Error loading leave requests");
      }
    });
  }

  // ============================
  // ✅ Approve / Reject Student Leave
  // ============================
  approveStudent(item: any) {
    this.api.approveLeave(item.id).subscribe({
      next: () => {
        item.status = 'Approved';
      },
      error: () => alert("Error approving leave")
    });
  }

  rejectStudent(item: any) {
    this.api.rejectLeave(item.id).subscribe({
      next: () => {
        item.status = 'Rejected';
      },
      error: () => alert("Error rejecting leave")
    });
  }

  // ============================
  // ✅ Teacher Leave Functions (COMMENTED)
  // ============================
  /*
  assignSubstitute(item: any) { 
    alert(`Substitute assigned: ${item.substitute}`); 
  }
  approveTeacher(item: any) { item.status = 'Approved'; }
  rejectTeacher(item: any) { item.status = 'Rejected'; }
  */
}
