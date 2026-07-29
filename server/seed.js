require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Event = require('./models/Event');
const Post = require('./models/Post');
const Template = require('./models/Template');
const Notification = require('./models/Notification');

const seedData = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing existing database data...');
    await User.deleteMany({});
    await Event.deleteMany({});
    await Post.deleteMany({});
    await Template.deleteMany({});
    await Notification.deleteMany({});

    console.log('👤 Creating initial users...');
    const coordinator = await User.create({
      name: 'Dr. Ramesh Sharma (Coordinator)',
      email: 'coordinator@univ.edu',
      password: 'Admin@123',
      role: 'Coordinator',
    });

    const volunteer = await User.create({
      name: 'Ananya Verma (Volunteer)',
      email: 'volunteer@univ.edu',
      password: 'Volunteer@123',
      role: 'Volunteer',
    });

    console.log('📅 Seeding department events...');
    const today = new Date();
    const formatDate = (daysOffset) => {
      const d = new Date(today);
      d.setDate(d.getDate() + daysOffset);
      return d.toISOString().split('T')[0];
    };

    const event1 = await Event.create({
      title: 'AI & Machine Learning Workshop 2026',
      description: 'Hands-on workshop covering Deep Learning, Neural Networks, and PyTorch essentials.',
      category: 'Workshop',
      venue: 'Main Auditorium, Block C',
      date: formatDate(3),
      time: '10:00',
      organizer: 'Department of Computer Science',
      createdBy: coordinator._id,
    });

    const event2 = await Event.create({
      title: 'Annual Campus Placement Drive - Microsoft & Google',
      description: 'On-campus recruitment drive for final year B.Tech and M.Tech students.',
      category: 'Placement Drive',
      venue: 'Placement Cell & Seminar Hall 2',
      date: formatDate(7),
      time: '09:00',
      organizer: 'Training & Placement Cell',
      createdBy: coordinator._id,
    });

    const event3 = await Event.create({
      title: 'HackInnovate 24-Hour Codefest',
      description: 'Inter-college hackathon focusing on Sustainable Tech and Smart Cities.',
      category: 'Competition',
      venue: 'CS Innovation Lab',
      date: formatDate(12),
      time: '11:00',
      organizer: 'ACM Student Chapter',
      createdBy: volunteer._id,
    });

    const event4 = await Event.create({
      title: 'Guest Lecture: Quantum Computing Frontiers',
      description: 'Special lecture by Senior Scientist from ISRO on quantum cryptography.',
      category: 'Guest Lecture',
      venue: 'E-Classroom 101',
      date: formatDate(15),
      time: '14:00',
      organizer: 'Department of Physics & CS',
      createdBy: coordinator._id,
    });

    console.log('📱 Seeding social media posts...');
    const post1 = await Post.create({
      title: 'AI Workshop Registration Announcement',
      caption: '🚀 Dive into the world of AI & ML! Join us for an exclusive hands-on Workshop with industry experts. Limited seats available! Register now via link in bio.',
      hashtags: '#AI #MachineLearning #TechWorkshop #UniversityEvents #FutureTech',
      platform: 'Instagram',
      publishDate: formatDate(2),
      publishTime: '10:00',
      status: 'Scheduled',
      engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
      eventId: event1._id,
      createdBy: volunteer._id,
    });

    const post2 = await Post.create({
      title: 'Placement Drive Alert for Final Years',
      caption: '💼 Big news for Batch of 2026! Top tech giants are coming to campus next week. Update your resumes and gear up for coding rounds.',
      hashtags: '#Placements2026 #CampusPlacement #CareerGoals #TechJobs',
      platform: 'LinkedIn',
      publishDate: formatDate(6),
      publishTime: '09:00',
      status: 'Scheduled',
      engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
      eventId: event2._id,
      createdBy: coordinator._id,
    });

    const post3 = await Post.create({
      title: 'HackInnovate Teaser Video Campaign',
      caption: '💡 Got an idea that can solve real-world problems? Showcase your skills at HackInnovate 2026. Cash prizes worth ₹1,00,000 up for grabs!',
      hashtags: '#Hackathon #CodingCompetition #Innovation #HackInnovate',
      platform: 'Facebook',
      publishDate: formatDate(-2),
      publishTime: '18:00',
      status: 'Published',
      engagement: { likes: 342, comments: 45, shares: 89, reach: 4200 },
      eventId: event3._id,
      createdBy: volunteer._id,
    });

    const post4 = await Post.create({
      title: 'Guest Lecture Flyer Draft',
      caption: 'Quantum Computing is changing the cryptography landscape. Learn directly from ISRO experts.',
      hashtags: '#QuantumComputing #ScienceLecture #PhysicsCS',
      platform: 'X',
      publishDate: formatDate(14),
      publishTime: '15:00',
      status: 'Draft',
      engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
      eventId: event4._id,
      createdBy: volunteer._id,
    });

    console.log('🎨 Seeding reusable templates...');
    await Template.create({
      templateName: 'Official Event Announcement Standard',
      caption: '📢 **DEPT ANNOUNCEMENT** 📢\nWe are thrilled to announce {{Event_Name}} happening on {{Date}} at {{Venue}}. Don\'t miss out on this incredible opportunity!\n\n🔗 Link to register: {{Link}}',
      hashtags: '#DeptNews #UniversityEvents #Education #CampusLife',
      category: 'General Event',
      createdBy: coordinator._id,
    });

    await Template.create({
      templateName: 'Placement & Job Drive Alert',
      caption: '🎓 **CAMPUS PLACEMENT DRIVE ALERT** 💼\nCompany: {{Company_Name}}\nEligible Branches: CS, IT, ECE\nDate & Time: {{Date_Time}}\nVenue: {{Venue}}\n\nPrepare your portfolios and arrive in formal attire.',
      hashtags: '#CareerCell #PlacementAlert #CampusDrive #Jobs',
      category: 'Placement Drive',
      createdBy: coordinator._id,
    });

    await Template.create({
      templateName: 'Workshop & Tech Seminar Showcase',
      caption: '🔥 **LEARN FROM THE BEST** 🔥\nJoin our hands-on workshop on {{Topic}}! Gain practical experience, certificates, and network with domain specialists.\n\nSeats are strictly limited on a first-come, first-served basis.',
      hashtags: '#TechWorkshop #SkillUp #HandsOnLearning',
      category: 'Workshop',
      createdBy: volunteer._id,
    });

    console.log('🔔 Seeding initial notifications...');
    await Notification.create({
      title: 'New Event Created',
      message: `"${event1.title}" (Workshop) scheduled for ${event1.date} by Dr. Ramesh Sharma.`,
      type: 'info',
    });

    await Notification.create({
      title: 'Post Scheduled',
      message: `Post "${post1.title}" scheduled for ${post1.publishDate} on Instagram.`,
      type: 'info',
    });

    await Notification.create({
      title: 'Schedule Conflict Overridden',
      message: `Coordinator Dr. Ramesh Sharma approved scheduling for post "${post2.title}" during Placement Drive window.`,
      type: 'warning',
    });

    console.log('✅ Seeding completed successfully!');
    console.log('----------------------------------------------------');
    console.log('🔑 Seeded Accounts for Testing:');
    console.log('1. Department Coordinator (Admin):');
    console.log('   Email:    coordinator@univ.edu');
    console.log('   Password: Admin@123');
    console.log('\n2. Student Volunteer:');
    console.log('   Email:    volunteer@univ.edu');
    console.log('   Password: Volunteer@123');
    console.log('----------------------------------------------------');
    const mongoose = require('mongoose');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error Seeding Data:', error);
    process.exit(1);
  }
};

seedData();

