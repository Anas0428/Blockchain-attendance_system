import React, { useState, useEffect } from 'react';
import { Plus, Search, Users, BookOpen, GraduationCap, Calendar, Shield, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

// Mock API functions (replace with actual backend calls)
const API = {
  async getDepartments() {
    const stored = localStorage.getItem('departments');
    return stored ? JSON.parse(stored) : [];
  },
  async getClasses(deptId) {
    const stored = localStorage.getItem('classes');
    const all = stored ? JSON.parse(stored) : [];
    return deptId ? all.filter(c => c.departmentId === deptId) : all;
  },
  async getStudents(classId) {
    const stored = localStorage.getItem('students');
    const all = stored ? JSON.parse(stored) : [];
    return classId ? all.filter(s => s.classId === classId) : all;
  },
  async saveDepartment(dept) {
    const deps = await this.getDepartments();
    deps.push(dept);
    localStorage.setItem('departments', JSON.stringify(deps));
    return dept;
  },
  async saveClass(cls) {
    const classes = await this.getClasses();
    classes.push(cls);
    localStorage.setItem('classes', JSON.stringify(classes));
    return cls;
  },
  async saveStudent(student) {
    const students = await this.getStudents();
    students.push(student);
    localStorage.setItem('students', JSON.stringify(students));
    return student;
  },
  async markAttendance(studentId, status) {
    const attendance = JSON.parse(localStorage.getItem('attendance') || '[]');
    const record = {
      studentId,
      status,
      timestamp: Date.now(),
      blockHash: this.generateHash()
    };
    attendance.push(record);
    localStorage.setItem('attendance', JSON.stringify(attendance));
    return record;
  },
  generateHash() {
    return Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
  }
};

export default function BAMS() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const deps = await API.getDepartments();
    const cls = await API.getClasses();
    const stds = await API.getStudents();
    setDepartments(deps);
    setClasses(cls);
    setStudents(stds);
  };

  const handleAddDepartment = async (name) => {
    const dept = {
      id: `dept_${Date.now()}`,
      name,
      timestamp: Date.now(),
      blockHash: API.generateHash()
    };
    await API.saveDepartment(dept);
    await loadData();
    setShowAddModal(false);
  };

  const handleAddClass = async (name, deptId) => {
    const cls = {
      id: `class_${Date.now()}`,
      name,
      departmentId: deptId,
      timestamp: Date.now(),
      blockHash: API.generateHash()
    };
    await API.saveClass(cls);
    await loadData();
    setShowAddModal(false);
  };

  const handleAddStudent = async (name, rollNo, classId) => {
    const student = {
      id: `student_${Date.now()}`,
      name,
      rollNo,
      classId,
      timestamp: Date.now(),
      blockHash: API.generateHash()
    };
    await API.saveStudent(student);
    await loadData();
    setShowAddModal(false);
  };

  const handleMarkAttendance = async (studentId, status) => {
    await API.markAttendance(studentId, status);
    alert(`Attendance marked: ${status}`);
  };

  const filteredDepartments = departments.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredClasses = selectedDept 
    ? classes.filter(c => c.departmentId === selectedDept.id)
    : classes;

  const filteredStudents = selectedClass
    ? students.filter(s => s.classId === selectedClass.id)
    : students;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-indigo-600">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-10 h-10 text-indigo-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">BAMS</h1>
                <p className="text-sm text-gray-600">Blockchain Attendance Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm font-semibold text-green-700">Blockchain Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Users },
              { id: 'departments', label: 'Departments', icon: BookOpen },
              { id: 'classes', label: 'Classes', icon: GraduationCap },
              { id: 'students', label: 'Students', icon: Users },
              { id: 'attendance', label: 'Attendance', icon: Calendar }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 font-medium transition-all ${
                    activeTab === tab.id
                      ? 'border-b-4 border-indigo-600 text-indigo-600'
                      : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Departments"
              value={departments.length}
              icon={BookOpen}
              color="blue"
            />
            <StatCard
              title="Classes"
              value={classes.length}
              icon={GraduationCap}
              color="green"
            />
            <StatCard
              title="Students"
              value={students.length}
              icon={Users}
              color="purple"
            />
            <StatCard
              title="Blockchain Blocks"
              value={departments.length + classes.length + students.length}
              icon={Shield}
              color="indigo"
            />
          </div>
        )}

        {/* Departments */}
        {activeTab === 'departments' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Departments</h2>
              <button
                onClick={() => {
                  setModalType('department');
                  setShowAddModal(true);
                }}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <Plus className="w-5 h-5" />
                <span>Add Department</span>
              </button>
            </div>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search departments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div className="grid gap-4">
              {filteredDepartments.map(dept => (
                <div key={dept.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{dept.name}</h3>
                      <p className="text-sm text-gray-600">Block Hash: {dept.blockHash?.slice(0, 16)}...</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDept(dept);
                        setActiveTab('classes');
                      }}
                      className="text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      View Classes →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Classes */}
        {activeTab === 'classes' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Classes</h2>
              <button
                onClick={() => {
                  setModalType('class');
                  setShowAddModal(true);
                }}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <Plus className="w-5 h-5" />
                <span>Add Class</span>
              </button>
            </div>
            <div className="grid gap-4">
              {filteredClasses.map(cls => (
                <div key={cls.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{cls.name}</h3>
                      <p className="text-sm text-gray-600">Block Hash: {cls.blockHash?.slice(0, 16)}...</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedClass(cls);
                        setActiveTab('students');
                      }}
                      className="text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      View Students →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Students */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Students</h2>
              <button
                onClick={() => {
                  setModalType('student');
                  setShowAddModal(true);
                }}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                <Plus className="w-5 h-5" />
                <span>Add Student</span>
              </button>
            </div>
            <div className="grid gap-4">
              {filteredStudents.map(student => (
                <div key={student.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{student.name}</h3>
                      <p className="text-sm text-gray-600">Roll No: {student.rollNo}</p>
                      <p className="text-sm text-gray-600">Block Hash: {student.blockHash?.slice(0, 16)}...</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMarkAttendance(student.id, 'Present')}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-sm"
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleMarkAttendance(student.id, 'Absent')}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleMarkAttendance(student.id, 'Leave')}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                      >
                        Leave
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add Modal */}
      {showAddModal && (
        <Modal
          type={modalType}
          departments={departments}
          classes={classes}
          onClose={() => setShowAddModal(false)}
          onAddDepartment={handleAddDepartment}
          onAddClass={handleAddClass}
          onAddStudent={handleAddStudent}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500'
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`${colors[color]} p-3 rounded-lg`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
    </div>
  );
}

function Modal({ type, departments, classes, onClose, onAddDepartment, onAddClass, onAddStudent }) {
  const [formData, setFormData] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (type === 'department') {
      onAddDepartment(formData.name);
    } else if (type === 'class') {
      onAddClass(formData.name, formData.departmentId);
    } else if (type === 'student') {
      onAddStudent(formData.name, formData.rollNo, formData.classId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-xl font-bold mb-4">Add {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            {type === 'student' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, rollNo: e.target.value})}
                />
              </div>
            )}
            {type === 'class' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}
            {type === 'student' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                <select
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, classId: e.target.value})}
                >
                  <option value="">Select Class</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
            >
              Add
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}