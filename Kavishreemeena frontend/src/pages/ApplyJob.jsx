import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockGetJobByIdApi, mockApplyJobApi } from '../services/mockApi';
import './ApplyJob.css';

const ApplyJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { getValidToken } = useAuth();
  
  const [job, setJob] = useState(null);
  const [isLoadingJob, setIsLoadingJob] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    jobTitle: '',
    resumeUrl: ''
  });
  
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const token = await getValidToken();
        if (!token) {
          setError('Authentication required');
          return;
        }

        const response = await mockGetJobByIdApi(jobId);
        if (response.success) {
          setJob(response.data);
          setFormData(prev => ({
            ...prev,
            jobTitle: response.data.title
          }));
        } else {
          setError('Job not found');
        }
      } catch (err) {
        setError('An error occurred while fetching job details');
      } finally {
        setIsLoadingJob(false);
      }
    };

    fetchJob();
  }, [jobId, getValidToken]);

  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required';
    } else if (!/^[\d\s\-+()]{10,}$/.test(formData.phoneNumber)) {
      errors.phoneNumber = 'Please enter a valid phone number';
    }

    if (formData.resumeUrl.trim() && !/^https?:\/\/.+/.test(formData.resumeUrl)) {
      errors.resumeUrl = 'Please enter a valid URL starting with http:// or https://';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const token = await getValidToken();
      if (!token) {
        setError('Authentication required');
        return;
      }

      const applicationData = {
        ...formData,
        jobId: job.id,
        appliedAt: new Date().toISOString()
      };

      const response = await mockApplyJobApi(applicationData);
      
      if (response.success) {
        setSubmitSuccess(true);
      } else {
        setError('Failed to submit application');
      }
    } catch (err) {
      setError('An error occurred while submitting your application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingJob) {
    return (
      <div className="apply-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="apply-container">
        <div className="error-state">
          <p>{error}</p>
          <Link to="/jobs" className="btn-back">Back to Jobs</Link>
        </div>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="apply-container">
        <div className="success-state">
          <h2>Application Submitted!</h2>
          <p>Thank you for applying for <strong>{job.title}</strong> at <strong>{job.company}</strong>.</p>
          <p>We will review your application and get back to you soon.</p>
          <Link to="/jobs" className="btn-back-to-jobs">Browse More Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="apply-container">
      <Link to="/jobs" className="back-link">
        ← Back to Jobs
      </Link>

      <div className="apply-card">
        <div className="job-summary">
          <h2>Apply for Position</h2>
          <div className="job-info">
            <h3>{job.title}</h3>
            <p className="company-name">{job.company}</p>
            <p className="location">{job.location}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="apply-form">
          {error && (
            <div className="form-error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={formErrors.fullName ? 'error' : ''}
            />
            {formErrors.fullName && (
              <span className="field-error">{formErrors.fullName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className={formErrors.email ? 'error' : ''}
            />
            {formErrors.email && (
              <span className="field-error">{formErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number *</label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className={formErrors.phoneNumber ? 'error' : ''}
            />
            {formErrors.phoneNumber && (
              <span className="field-error">{formErrors.phoneNumber}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="jobTitle">Job Title</label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              value={formData.jobTitle}
              readOnly
              className="readonly"
            />
          </div>

          <div className="form-group">
            <label htmlFor="resumeUrl">Resume URL (Optional)</label>
            <input
              type="url"
              id="resumeUrl"
              name="resumeUrl"
              value={formData.resumeUrl}
              onChange={handleChange}
              placeholder="https://example.com/my-resume.pdf"
              className={formErrors.resumeUrl ? 'error' : ''}
            />
            {formErrors.resumeUrl && (
              <span className="field-error">{formErrors.resumeUrl}</span>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Submitting...
              </>
            ) : (
              'Submit Application'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplyJob;
