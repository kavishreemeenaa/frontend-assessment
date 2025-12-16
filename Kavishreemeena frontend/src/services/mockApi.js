const MOCK_JOBS = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechCorp Solutions",
    location: "New York, NY",
    description: "We are looking for an experienced Frontend Developer to join our team.",
    salary: "$80,000 - $120,000"
  },
  {
    id: 2,
    title: "Backend Engineer",
    company: "DataFlow Inc",
    location: "San Francisco, CA",
    description: "Join our backend team to build scalable microservices.",
    salary: "$90,000 - $140,000"
  },
  {
    id: 3,
    title: "Full Stack Developer",
    company: "StartupXYZ",
    location: "Remote",
    description: "Work on exciting projects as a full stack developer.",
    salary: "$70,000 - $110,000"
  },
  {
    id: 4,
    title: "UI/UX Designer",
    company: "Creative Studios",
    location: "Los Angeles, CA",
    description: "Design beautiful and intuitive user interfaces.",
    salary: "$65,000 - $95,000"
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "CloudTech Systems",
    location: "Seattle, WA",
    description: "Manage and optimize our cloud infrastructure.",
    salary: "$95,000 - $145,000"
  },
  {
    id: 6,
    title: "React Developer",
    company: "WebApp Masters",
    location: "Austin, TX",
    description: "Build modern web applications using React.",
    salary: "$75,000 - $115,000"
  },
  {
    id: 7,
    title: "Software Architect",
    company: "Enterprise Solutions",
    location: "Chicago, IL",
    description: "Lead architectural decisions for enterprise applications.",
    salary: "$130,000 - $180,000"
  },
  {
    id: 8,
    title: "Junior Developer",
    company: "GrowthTech",
    location: "Remote",
    description: "Great opportunity for junior developers to learn and grow.",
    salary: "$50,000 - $70,000"
  }
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockLoginApi = async (username, password) => {
  await delay(800);
  
  if (username && password) {
    return {
      success: true,
      data: {
        accessToken: "access-token-123",
        refreshToken: "refresh-token-abc",
        expiresIn: 120
      }
    };
  }
  
  return {
    success: false,
    error: "Invalid credentials"
  };
};

export const mockRefreshTokenApi = async (refreshToken) => {
  await delay(500);
  
  if (refreshToken) {
    return {
      success: true,
      data: {
        accessToken: "new-access-token-456",
        expiresIn: 120
      }
    };
  }
  
  return {
    success: false,
    error: "Invalid refresh token"
  };
};

export const mockGetJobsApi = async () => {
  await delay(300);
  return {
    success: true,
    data: MOCK_JOBS
  };
};

export const mockGetJobByIdApi = async (jobId) => {
  await delay(200);
  const job = MOCK_JOBS.find(j => j.id === parseInt(jobId));
  
  if (job) {
    return {
      success: true,
      data: job
    };
  }
  
  return {
    success: false,
    error: "Job not found"
  };
};

export const mockApplyJobApi = async (applicationData) => {
  await delay(600);
  console.log("Job Application Submitted:", applicationData);
  return {
    success: true,
    message: "Application submitted successfully!"
  };
};
