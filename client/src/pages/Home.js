import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaCode, 
  FaBriefcase, 
  FaUsers, 
  FaRocket, 
  FaShieldAlt, 
  FaGlobe,
  FaArrowRight,
  FaStar
} from 'react-icons/fa';

const Home = () => {
  const features = [
    {
      icon: <FaCode className="w-6 h-6" />,
      title: 'Find Your Dream Job',
      description: 'Browse thousands of freelance and part-time opportunities from top companies worldwide.'
    },
    {
      icon: <FaBriefcase className="w-6 h-6" />,
      title: 'Hire Top Talent',
      description: 'Connect with skilled developers and professionals for your projects and teams.'
    },
    {
      icon: <FaUsers className="w-6 h-6" />,
      title: 'Build Your Network',
      description: 'Create meaningful connections with industry professionals and expand your opportunities.'
    },
    {
      icon: <FaRocket className="w-6 h-6" />,
      title: 'Fast & Efficient',
      description: 'Streamlined application process and quick response times for both job seekers and employers.'
    },
    {
      icon: <FaShieldAlt className="w-6 h-6" />,
      title: 'Secure Platform',
      description: 'Your data and communications are protected with enterprise-grade security measures.'
    },
    {
      icon: <FaGlobe className="w-6 h-6" />,
      title: 'Global Reach',
      description: 'Access opportunities and talent from around the world, regardless of your location.'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Active Jobs' },
    { number: '50K+', label: 'Developers' },
    { number: '5K+', label: 'Companies' },
    { number: '95%', label: 'Success Rate' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-secondary-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6"
            >
              Connect Developers with
              <span className="text-primary-600"> Companies</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto"
            >
              The premier platform for freelance and part-time opportunities. 
              Find your next project or hire the perfect talent for your team.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link
                to="/register"
                className="btn btn-primary text-lg px-8 py-3 flex items-center space-x-2"
              >
                <span>Get Started</span>
                <FaArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/jobseeker/jobs"
                className="btn btn-outline text-lg px-8 py-3"
              >
                Browse Jobs
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose ConnectHire?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide everything you need to succeed in the freelance and remote work market.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of developers and companies who are already using ConnectHire to find opportunities and talent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="btn btn-outline border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-gray-600">
              Don't just take our word for it - hear from our community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'Full-Stack Developer',
                content: 'ConnectHire helped me find amazing freelance opportunities. The platform is intuitive and the support team is fantastic!',
                rating: 5
              },
              {
                name: 'Mike Chen',
                role: 'Startup Founder',
                content: 'We found our lead developer through ConnectHire. The quality of talent and the hiring process exceeded our expectations.',
                rating: 5
              },
              {
                name: 'Emily Rodriguez',
                role: 'Frontend Developer',
                content: 'The job matching algorithm is spot-on. I found projects that perfectly match my skills and career goals.',
                rating: 5
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="w-5 h-5 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-gray-500">{testimonial.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
