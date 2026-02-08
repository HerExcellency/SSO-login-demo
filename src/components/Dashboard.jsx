import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  const stats = [
    { title: 'Total Users', value: '1,234', change: '+12%', positive: true },
    { title: 'Revenue', value: '$45,678', change: '+8%', positive: true },
    { title: 'Orders', value: '567', change: '-3%', positive: false },
    { title: 'Conversion', value: '3.2%', change: '+5%', positive: true }
  ];

  const activities = [
    { text: 'New user registration', time: '2 minutes ago' },
    { text: 'Order #1234 completed', time: '15 minutes ago' },
    { text: 'Payment received', time: '1 hour ago' },
    { text: 'New comment on report', time: '3 hours ago' }
  ];

  const navItems = [
    { icon: '☰', label: 'Overview', active: true },
    { icon: '📈', label: 'Analytics', active: false },
    { icon: '📄', label: 'Reports', active: false },
    { icon: '⚙', label: 'Settings', active: false }
  ];

  return (
    <div className="dashboard-container">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>Dashboard</h2>
        </div>
        <ul className="nav-menu">
          {navItems.map((item, index) => (
            <li key={index} className={`nav-item ${item.active ? 'active' : ''}`}>
              <a href="#">
                <span className="icon">{item.icon}</span> {item.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        <header className="top-header">
          <h1>Welcome back, User!</h1>
          <div className="user-info">
            <span className="avatar">U</span>
          </div>
        </header>

        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <h3>{stat.title}</h3>
              <p className="stat-number">{stat.value}</p>
              <span className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                {stat.change}
              </span>
            </div>
          ))}
        </div>

        <div className="content-grid">
          <div className="card recent-activity">
            <h3>Recent Activity</h3>
            <ul className="activity-list">
              {activities.map((activity, index) => (
                <li key={index}>
                  <span className="activity-dot"></span>
                  <div className="activity-content">
                    <p>{activity.text}</p>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button className="action-btn">Add User</button>
              <button className="action-btn">Create Report</button>
              <button className="action-btn">Export Data</button>
              <button className="action-btn">View Analytics</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
