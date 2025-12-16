import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockGetJobsApi } from '../services/mockApi';
import './JobList.css';

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { getValidToken } = useAuth();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = await getValidToken();
        if (!token) {
          setError('Authentication required');
          return;
        }

        const response = await mockGetJobsApi();
        if (response.success) {
          setJobs(response.data);
          setFilteredJobs(response.data);
          
          const uniqueLocations = [...new Set(response.data.map(job => job.location))];
          setLocations(uniqueLocations);
        } else {
          setError('Failed to fetch jobs');
        }
      } catch (err) {
        setError('An error occurred while fetching jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [getValidToken]);

  useEffect(() => {
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (locationFilter) {
      filtered = filtered.filter(job => job.location === locationFilter);
    }

    setFilteredJobs(filtered);
  }, [searchTerm, locationFilter, jobs]);

  const clearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
  };

  if (isLoading) {
    return (
      <div className="jobs-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="jobs-container">
        <div className="error-state">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="jobs-container">
      <div className="jobs-header">
        <h1>Job Listings</h1>
        <p>Find your next opportunity</p>
      </div>

      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by job title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-box">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            <option value="">All Locations</option>
            {locations.map(location => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        {(searchTerm || locationFilter) && (
          <button className="clear-filters" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="jobs-stats">
        <span>Showing {filteredJobs.length} of {jobs.length} jobs</span>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="no-results">
          <p>No jobs found matching your criteria</p>
          <button onClick={clearFilters}>Clear Filters</button>
        </div>
      ) : (
        <div className="jobs-grid">
          {filteredJobs.map(job => (
            <div key={job.id} className="job-card">
              <div className="job-card-header">
                <h3 className="job-title">{job.title}</h3>
                <span className="job-salary">{job.salary}</span>
              </div>
              
              <div className="job-meta">
                <div className="job-meta-row">
                  <span className="job-meta-label">Company</span>
                  <span className="job-meta-value">{job.company}</span>
                </div>
                <div className="job-meta-row">
                  <span className="job-meta-label">Location</span>
                  <span className="job-meta-value">{job.location}</span>
                </div>
              </div>
              
              <p className="job-description">{job.description}</p>
              
              <Link to={`/apply/${job.id}`} className="btn-apply">
                Apply Now
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;
