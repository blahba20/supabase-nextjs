import Link from "next/link";

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
      <p className="text-gray-600">
        Welcome, Admin! 🎉 Here you can manage teachers, students, and system
        settings.
      </p>
      <form action="/auth/signout" method="post">
        <button className="mt-4 border rounded px-3 py-2">Sign out</button>
      </form>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold">Manage Teachers</h2>
          <p className="text-sm text-gray-500">
            Add, update, or remove teacher accounts.
          </p>
          <Link
            href="/admin/create-teacher"
            className="inline-block mt-2 text-blue-600 hover:underline"
          >
            ➕ Create Teacher
          </Link>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold">Manage Students</h2>
          <p className="text-sm text-gray-500">
            View student records and monitor progress.
          </p>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
          <h2 className="font-semibold">Reports</h2>
          <p className="text-sm text-gray-500">
            Generate system and attendance reports.
          </p>
        </div>
      </div>
    </div>
  );
}
