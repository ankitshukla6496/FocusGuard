// Mock data for insights when no live data available
export const weeklyData = [
  { day: 'Mon', focusHours: 5.2, distractions: 14 },
  { day: 'Tue', focusHours: 6.1, distractions: 9 },
  { day: 'Wed', focusHours: 4.8, distractions: 18 },
  { day: 'Thu', focusHours: 7.0, distractions: 7 },
  { day: 'Fri', focusHours: 5.5, distractions: 12 },
  { day: 'Sat', focusHours: 2.3, distractions: 5 },
  { day: 'Sun', focusHours: 1.1, distractions: 3 },
];

export const hourlyData = [
  { hour: '8am', score: 72 },
  { hour: '9am', score: 85 },
  { hour: '10am', score: 91 },
  { hour: '11am', score: 88 },
  { hour: '12pm', score: 45 },
  { hour: '1pm', score: 55 },
  { hour: '2pm', score: 78 },
  { hour: '3pm', score: 82 },
  { hour: '4pm', score: 76 },
  { hour: '5pm', score: 60 },
];

export const insights = [
  {
    id: 1,
    icon: 'trending-up',
    title: 'Peak Focus: 10–11am',
    description: 'Your highest focus scores consistently occur between 10-11am. Schedule deep work during this window.',
    color: '#00e5a0',
  },
  {
    id: 2,
    icon: 'restaurant',
    title: 'Post-Lunch Dip',
    description: 'Focus drops 40% between 12-1pm. A short walk before returning could help.',
    color: '#ffb84d',
  },
  {
    id: 3,
    icon: 'eye-off',
    title: 'Phone Distractions',
    description: 'You look away from screen ~3x per hour on average. Most glances are to the right (phone?)',
    color: '#ff4757',
  },
  {
    id: 4,
    icon: 'moon',
    title: 'Late Sessions Less Effective',
    description: 'Sessions after 6pm average 35% lower focus scores than morning sessions.',
    color: '#1a9fff',
  },
];

export const mockAlertHistory = [
  {
    id: 'a1',
    type: 'user_away',
    title: 'You were away for 8 minutes',
    message: 'Screen was ON and unlocked while you were away.',
    severity: 'medium',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'a2',
    type: 'stranger',
    title: 'Unknown person detected',
    message: 'An unrecognized face was seen near your screen.',
    severity: 'high',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'a3',
    type: 'distraction',
    title: 'Extended distraction',
    message: 'You were distracted for 7 minutes during a focus session.',
    severity: 'low',
    timestamp: new Date(Date.now() - 10800000).toISOString(),
  },
];
