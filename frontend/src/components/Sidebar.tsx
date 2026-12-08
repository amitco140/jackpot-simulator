export default function Sidebar() {
  return (
    <div className='fixed left-0 flex h-screen w-[8%] flex-col items-center border-r border-slate-600 bg-primary text-white'>
      <div className='flex flex-col items-center pt-5'>
        <div className='h-20 w-20 rounded-full bg-slate-600'></div>
        <h1 className='pt-2 text-2xl font-bold'>Username</h1>
        <h2 className='text-lg'>Balance: $0</h2>
      </div>
    </div>
  );
}
