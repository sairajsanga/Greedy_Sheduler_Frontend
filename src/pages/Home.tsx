import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import axios from 'axios';
import { User, LogOut, CheckCircle, Trash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth, User as UserData } from '@/auth/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import API_URL from '@/api';

type Task = {
  id: string;
  title: string;
  deadline: string;
  profit: number;
};

const Home = () => {
  const { logout, user: currUser, isLoading } = useAuth();
  const [user, setUser] = useState<UserData>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [optimizedTasks, setOptimizedTasks] = useState<Task[]>([]);
  const [totalProfit, setTotalProfit] = useState<number>(0);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [profit, setProfit] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading) {
      if (!currUser) {
        navigate('/login');
      } else {
        setUser(currUser);
        fetchTasks();
        fetchOptimizedTasks();
      }
    }
  }, [isLoading, currUser]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/tasks`, {
        withCredentials: true,
      });

      const jobs = await res.data;
      
      if (Array.isArray(jobs)) {
        const tasks: Task[] = jobs.map(job => ({
          id: job.id.toString(),
          title: job.jobName,
          deadline: job.deadLine,
          profit: job.profit,
        }))
        setTasks(tasks);
      } else {
        console.warn("Tasks API did not return an array:", res.data);
        setTasks([]);
      }
    } catch (err) {
      console.error(err);
      setTasks([]);
    }
  };

  const fetchOptimizedTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/tasks/optimized`, {
        withCredentials: true,
      });
      const data = await res.data;
      console.log(data);
      
      const tasks: Task[] = data.jobs.map(job => ({
        id: '',
        title: job.title,
        deadline: job.deadline,
        profit: job.profit,
      }));

      setOptimizedTasks(tasks);
      setTotalProfit(data.totalProfit)

    } catch (err) {
      console.error(err);
      setOptimizedTasks([]);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/api/tasks/${id}`, {
        withCredentials: true,
      });

      fetchTasks();
      fetchOptimizedTasks();

    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !deadline || !profit) return;

    const newTask = { title, deadline, profit: Number(profit) };

    console.log(newTask);
    
    try {
      const res = await axios.post(`${API_URL}/api/tasks`, newTask, {
        withCredentials: true,
      });
      fetchTasks();
      fetchOptimizedTasks();
      setTitle('');
      setDeadline('');
      setProfit('');
      setOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 to-zinc-800">

      {/* Header */}
      <header className="bg-zinc-900 shadow-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">
                Job Scheduler · Optimal Greedy Algorithm
              </h1>
            </div>

            {user && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-400">{user.name}</span>
                </div>
                <Button
                  className="bg-red-900 hover:bg-red-800"
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* LEFT SIDE */}
          <div className="space-y-6">

            {/* Add Task */}
            <Card className="bg-zinc-800">
              <CardHeader>
                <CardTitle className="text-white">Task Management</CardTitle>
              </CardHeader>
              <CardContent>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-green-700 hover:bg-green-600">
                      + Add New Task
                    </Button>
                  </DialogTrigger>

                  <DialogContent className="bg-zinc-900 border border-zinc-700 text-white max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Task</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleAddTask} className="mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* LEFT SIDE — Inputs */}
                        <div className="space-y-4">
                          <div>
                            <Label className="text-white">Job Title</Label>
                            <Input
                              className="bg-zinc-800 text-white border-zinc-700"
                              value={title}
                              onChange={(e) => setTitle(e.target.value)}
                              required
                            />
                          </div>

                          <div>
                            <Label className="text-white">Profit</Label>
                            <Input
                              type="number"
                              className="bg-zinc-800 text-white border-zinc-700"
                              value={profit}
                              onChange={(e) => setProfit(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        {/* RIGHT SIDE — Calendar */}
                        <div className="flex justify-center items-start">
                          <Calendar
                            mode="single"
                            selected={deadline ? new Date(deadline) : undefined}
                            onSelect={(date: Date | undefined) =>
                              setDeadline(date ? format(date, "yyyy-MM-dd") : "")
                            }
                            className="rounded-md bg-zinc-900 text-white border border-zinc-700 p-2"
                          />
                        </div>
                      </div>

                      <DialogFooter className="flex justify-end gap-3 mt-6">
                        <Button
                          type="button"
                          variant="outline"
                          className="border-zinc-600 text-gray-300"
                          onClick={() => setOpen(false)}
                        >
                          Cancel
                        </Button>

                        <Button className="bg-green-700 hover:bg-green-600">
                          Add Task
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            {/* All Tasks */}
            <Card className="bg-zinc-800">
              <CardHeader>
                <CardTitle className="text-white">All Tasks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.isArray(tasks) && tasks.length === 0 && (
                  <p className="text-gray-400">No tasks added yet.</p>
                )}
                {Array.isArray(tasks) && tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 border border-zinc-700 rounded-md text-white flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold">{task.title}</p>
                      <p className="text-sm text-gray-400">
                        Deadline: {task.deadline}
                      </p>
                    </div>

                    <div className="flex gap-2 items-center">

                      <p className="font-bold text-green-400">${task.profit}</p>
                      &nbsp;
                      <Button
                        className="bg-red-900 hover:bg-red-800 text-zinc-900"
                        onClick={() => handleDelete(task.id)}
                        variant="ghost"
                        size="sm"
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT SIDE */}
          <div>
            <Card className="bg-zinc-800">
              <CardHeader>
                <CardTitle className="text-white">Optimized Task Order</CardTitle>
                <br />
                <CardTitle className="text-white">Total Profit : <span className="text-green-400">${totalProfit}</span></CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.isArray(optimizedTasks) && optimizedTasks.length === 0 && (
                  <p className="text-gray-400">No optimized tasks yet.</p>
                )}
                {Array.isArray(optimizedTasks) && optimizedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 border border-green-700 rounded-md text-white flex justify-between"
                  >
                    <div>
                      <p className="font-semibold">{task.title}</p>
                      <p className="text-sm text-gray-400">
                        Deadline: {task.deadline}
                      </p>
                    </div>
                    <p className="font-bold text-green-400">${task.profit}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Home;
