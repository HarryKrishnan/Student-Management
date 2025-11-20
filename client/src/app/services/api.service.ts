import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8000/api'; // Update with your Django backend URL

  constructor(private http: HttpClient) {}

  // HTTP Options
  private getHttpOptions() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    };
  }

  // ========== Authentication ==========
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, credentials, this.getHttpOptions());
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData, this.getHttpOptions());
  }

  // ========== Users ==========
  getAllUsers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/`, this.getHttpOptions());
  }

  getUserById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/${id}/`, this.getHttpOptions());
  }

  getUsersByRole(role: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/users/?role=${role}`, this.getHttpOptions());
  }

  getAllTeachers(): Observable<any> {
    return this.getUsersByRole('teacher');
  }

  getUsersByClass(className: string, division?: string): Observable<any> {
    let url = `${this.baseUrl}/users/?className=${className}`;
    if (division) {
      url += `&division=${division}`;
    }
    return this.http.get(url, this.getHttpOptions());
  }

  getStudentsByTeacher(teacherId: number): Observable<any> {
    // First get the teacher's class, then get students
    return this.getTeacherClass(teacherId).pipe(
      map((classData: any) => {
        if (classData && classData.class_number && classData.division) {
          return this.getUsersByClass(classData.class_number.toString(), classData.division);
        }
        return { students: [] };
      })
    );
  }

  getStudentProfile(studentId: number): Observable<any> {
    return this.getUserById(studentId);
  }

  createUser(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/users/`, userData, this.getHttpOptions());
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${id}/`, userData, this.getHttpOptions());
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/users/${id}/`, this.getHttpOptions());
  }

  // ========== Classes ==========
  getAllClasses(): Observable<any> {
    return this.http.get(`${this.baseUrl}/classes/`, this.getHttpOptions());
  }

  getClassById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/classes/${id}/`, this.getHttpOptions());
  }

  getTeacherClass(teacherId: number): Observable<any> {
    // Get class where teacher is the class teacher
    return this.http.get(`${this.baseUrl}/classes/?teacherId=${teacherId}`, this.getHttpOptions()).pipe(
      map((response: any) => {
        if (Array.isArray(response) && response.length > 0) {
          return response[0];
        } else if (response.results && response.results.length > 0) {
          return response.results[0];
        }
        return null;
      })
    );
  }

  createClass(classData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/classes/`, classData, this.getHttpOptions());
  }

  updateClass(id: number, classData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/classes/${id}/`, classData, this.getHttpOptions());
  }

  deleteClass(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/classes/${id}/`, this.getHttpOptions());
  }

  // ========== Attendance ==========
  getAllAttendance(): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/`, this.getHttpOptions());
  }

  getAttendanceByStudent(studentId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/?student=${studentId}`, this.getHttpOptions());
  }

  getAttendanceByDate(date: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/?date=${date}`, this.getHttpOptions());
  }

  getAttendanceByClass(className: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/attendance/?className=${className}`, this.getHttpOptions());
  }

  getTodayAttendance(classId: number, date: string): Observable<any> {
    // Get attendance for a specific class and date
    return this.getClassById(classId).pipe(
      map((classData: any) => {
        if (classData) {
          const className = `${classData.class_number}${classData.division}`;
          return this.http.get(`${this.baseUrl}/attendance/?className=${className}&date=${date}`, this.getHttpOptions());
        }
        return { attendance: [] };
      })
    );
  }

  markAttendance(attendanceData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/attendance/`, attendanceData, this.getHttpOptions());
  }

  updateAttendance(id: number, attendanceData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/attendance/${id}/`, attendanceData, this.getHttpOptions());
  }

  deleteAttendance(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/attendance/${id}/`, this.getHttpOptions());
  }

  // ========== Leaves ==========
  getAllLeaves(): Observable<any> {
    return this.http.get(`${this.baseUrl}/leaves/`, this.getHttpOptions());
  }

  getAllLeaveRequests(): Observable<any> {
    return this.getAllLeaves();
  }

  getLeavesByStudent(studentId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/leaves/?student=${studentId}`, this.getHttpOptions());
  }

  getLeaveHistory(studentId: number): Observable<any> {
    return this.getLeavesByStudent(studentId);
  }

  getLeavesByStatus(status: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/leaves/?status=${status}`, this.getHttpOptions());
  }

  getClassLeaveRequests(classId: number): Observable<any> {
    // Get leaves for students in a specific class
    return this.getClassById(classId).pipe(
      map((classData: any) => {
        if (classData) {
          const className = `${classData.class_number}`;
          const division = classData.division;
          // Filter leaves by class students
          return this.http.get(`${this.baseUrl}/leaves/`, this.getHttpOptions());
        }
        return { leaves: [] };
      })
    );
  }

  createLeave(leaveData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/leaves/`, leaveData, this.getHttpOptions());
  }

  applyLeave(studentId: number, leaveData: any): Observable<any> {
    const payload = {
      ...leaveData,
      student: studentId
    };
    return this.createLeave(payload);
  }

  updateLeave(id: number, leaveData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/leaves/${id}/`, leaveData, this.getHttpOptions());
  }

  approveLeave(leaveId: number): Observable<any> {
    return this.updateLeave(leaveId, { status: 'Approved' });
  }

  rejectLeave(leaveId: number): Observable<any> {
    return this.updateLeave(leaveId, { status: 'Rejected' });
  }

  deleteLeave(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/leaves/${id}/`, this.getHttpOptions());
  }

  // ========== Subjects ==========
  getAllSubjects(): Observable<any> {
    return this.http.get(`${this.baseUrl}/subjects/`, this.getHttpOptions());
  }

  getSubjectsByClass(className: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/subjects/?className=${className}`, this.getHttpOptions());
  }

  getStudentSubjects(studentId: number): Observable<any> {
    // Get subjects for a student's class
    return this.getUserById(studentId).pipe(
      map((student: any) => {
        if (student && student.className) {
          return this.getSubjectsByClass(student.className);
        }
        return { subjects: [] };
      })
    );
  }

  getTeacherSubjects(teacherId: number): Observable<any> {
    // Get subjects taught by a teacher
    return this.getUserById(teacherId).pipe(
      map((teacher: any) => {
        if (teacher && teacher.subject) {
          // Return subjects where this teacher is assigned
          return this.http.get(`${this.baseUrl}/subjects/`, this.getHttpOptions());
        }
        return { subjects: [] };
      })
    );
  }

  createSubject(subjectData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/subjects/`, subjectData, this.getHttpOptions());
  }

  updateSubject(id: number, subjectData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/subjects/${id}/`, subjectData, this.getHttpOptions());
  }

  deleteSubject(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/subjects/${id}/`, this.getHttpOptions());
  }

  // ========== Events ==========
  getAllEvents(): Observable<any> {
    return this.http.get(`${this.baseUrl}/events/`, this.getHttpOptions());
  }

  getAdminEvents(): Observable<any> {
    return this.getAllEvents();
  }

  getEventsByAudience(audience: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/events/?audience=${audience}`, this.getHttpOptions());
  }

  getEventsByClass(className: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/events/?className=${className}`, this.getHttpOptions());
  }

  getClassEvents(classId: number): Observable<any> {
    // Get events for a specific class
    return this.getClassById(classId).pipe(
      map((classData: any) => {
        if (classData) {
          const className = `${classData.class_number}`;
          return this.getEventsByClass(className);
        }
        return { events: [] };
      })
    );
  }

  getStudentEvents(studentId: number): Observable<any> {
    // Get events for a student's class
    return this.getUserById(studentId).pipe(
      map((student: any) => {
        if (student && student.className) {
          return this.getEventsByClass(student.className);
        }
        return { events: [] };
      })
    );
  }

  createEvent(eventData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/events/`, eventData, this.getHttpOptions());
  }

  updateEvent(id: number, eventData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/events/${id}/`, eventData, this.getHttpOptions());
  }

  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/events/${id}/`, this.getHttpOptions());
  }
}