import { useEffect, useState } from 'react';
import { User, useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);

  const { user: self } = useUser();

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        console.error('Error fetching users:', data);
        return;
      }
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className='flex flex-col items-center justify-center p-4 max-w-6xl mx-auto'>
      <h1 className='pb-8 text-center text-4xl font-extrabold animate-in fade-in slide-in-from-bottom-2 duration-700 text-white'>
        Admin Dashboard
      </h1>
      <Card className='w-full overflow-x-auto shadow-2xl p-0 border-slate-700/50 bg-slate-800/40 rounded-xl animate-in fade-in duration-500'>
        <table className='w-full text-left text-sm text-text-muted min-w-[600px]'>
          <thead className='bg-slate-800/80 text-xs uppercase text-slate-400'>
            <tr>
              <th className='px-6 py-4'>ID</th>
              <th className='px-6 py-4'>Username</th>
              <th className='px-6 py-4'>Balance</th>
              <th className='px-6 py-4'>Status</th>
              <th className='px-6 py-4 text-right'>Actions</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-slate-700/50'>
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                fetchUsers={fetchUsers}
                self={self}
              />
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className='px-6 py-8 text-center'>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function UserRow({
  user,
  fetchUsers,
  self,
}: {
  user: User;
  fetchUsers: () => void;
  self: User | null;
}) {
  const toggleApproval = async () => {
    try {
      const response = await fetch(`/api/admin/setApproved`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, approved: !user.approved }),
      });

      if (!response.ok) {
        console.error('Error toggling approval:', response);
        return;
      }

      fetchUsers();
    } catch (error) {
      console.error('Error toggling approval:', error);
    }
  };

  const deleteUser = async () => {
    if (user.id === self?.id) {
      alert('You cannot delete yourself');
      return;
    }

    const confirmDelete = confirm(
      `Are you sure you want to delete ${user.username}?`,
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/deleteUser`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!response.ok) {
        console.error('Error deleting user:', response);
        return;
      }

      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const changeBalance = async () => {
    const newBalance = prompt(`Enter new balance for ${user.username}:`);
    if (newBalance === null || newBalance === '') {
      return;
    }

    try {
      const response = await fetch(`/api/admin/changeBalance`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, balance: Number(newBalance) }),
      });

      if (!response.ok) {
        console.error('Error changing balance:', response);
        return;
      }

      fetchUsers();
    } catch (error) {
      console.error('Error changing balance:', error);
    }
  };

  return (
    <tr className='bg-slate-800/10 hover:bg-slate-800/40 transition-colors'>
      <td className='px-6 py-4 font-mono text-xs text-text'>{user.id}</td>
      <td className='px-6 py-4 font-bold text-white'>{user.username} {user.id === self?.id && '(You)'}</td>
      <td className='px-6 py-4 font-mono text-green-400'>
        ${typeof user.balance === 'number' ? user.balance.toFixed(2) : user.balance}
      </td>
      <td className='px-6 py-4'>
        <Badge variant={user.approved ? 'success' : 'danger'}>
          {user.approved ? 'Approved' : 'Pending'}
        </Badge>
      </td>
      <td className='px-6 py-4 flex justify-end items-center gap-2'>
        <Button
          size='sm'
          variant={user.approved ? 'danger' : 'primary'}
          onClick={toggleApproval}
        >
          {user.approved ? 'Revoke' : 'Approve'}
        </Button>
        <Button size='sm' variant='secondary' onClick={changeBalance}>
          Balance
        </Button>
        <Button size='sm' variant='outline' className='text-accent hover:bg-accent/10 border-accent/20' onClick={deleteUser}>
          Delete
        </Button>
      </td>
    </tr>
  );
}
