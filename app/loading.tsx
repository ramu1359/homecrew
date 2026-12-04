export default function Loading() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-72 bg-gray-200 rounded-lg mx-auto" />
        <div className="h-4 w-96 bg-gray-200 rounded mx-auto" />
        <div className="h-12 w-full bg-gray-200 rounded-2xl" />
        <div className="flex gap-3">
          <div className="h-8 w-24 bg-gray-200 rounded-full" />
          <div className="h-8 w-24 bg-gray-200 rounded-full" />
          <div className="h-8 w-24 bg-gray-200 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-gray-200 rounded-2xl" />
          <div className="h-64 bg-gray-200 rounded-2xl" />
          <div className="h-64 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    </main>
  );
}
