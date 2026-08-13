import React from 'react';
import { Heart, Award, Users, Clock, Phone, MapPin, Mail, Star } from 'lucide-react';

export default function AboutUs() {
  const stats = [
    { label: 'Years of Service', value: '25+', icon: Clock },
    { label: 'Patients Served', value: '50,000+', icon: Users },
    { label: 'Medical Staff', value: '200+', icon: Heart },
    { label: 'Departments', value: '15+', icon: Award },
  ];

  const services = [
    'Emergency Care 24/7',
    'Advanced Surgical Procedures',
    'Cardiac Care Unit',
    'Intensive Care Unit (ICU)',
    'Maternity & Pediatric Care',
    'Diagnostic Imaging',
    'Laboratory Services',
    'Pharmacy Services',
    'Physiotherapy',
    'Ambulance Services',
  ];

  const team = [
    {
      name: 'Dr. Gourab Chatterjee',
      position: 'Chief Medical Officer & Founder',
      specialization: 'Cardiothoracic Surgery',
      experience: '25 years',
      image:
        'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
    },
    {
      name: 'Dr. Priya Sharma',
      position: 'Head of Emergency Medicine',
      specialization: 'Emergency Medicine',
      experience: '15 years',
      image:
        'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
    },
    {
      name: 'Dr. Rajesh Kumar',
      position: 'Chief of Pediatrics',
      specialization: 'Pediatric Medicine',
      experience: '18 years',
      image:
        'https://images.pexels.com/photos/6129967/pexels-photo-6129967.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
    },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About Gourab's Hospital</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Providing exceptional healthcare services with compassion, innovation, and excellence for
          over 25 years.
        </p>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-lg mb-6">
              To provide world-class healthcare services that are accessible, affordable, and
              delivered with the highest standards of medical excellence and patient care. We are
              committed to improving the health and well-being of our community through innovative
              treatments and compassionate care.
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star className="w-5 h-5 text-yellow-400 mr-1" />
                <span className="font-semibold">4.8/5 Patient Rating</span>
              </div>
            </div>
          </div>
          <div className="text-center">
            <img
              src="https://images.pexels.com/photos/263402/pexels-photo-263402.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop"
              alt="Hospital Building"
              className="rounded-lg shadow-lg w-full h-64 object-cover"
            />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <stat.icon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Services */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Our Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Heart className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span className="text-gray-700">{service}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Leadership Team */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Our Leadership Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((member, index) => (
            <div key={index} className="text-center">
              <img
                src={member.image}
                alt={member.name}
                className="w-32 h-32 rounded-full mx-auto mb-4 object-cover shadow-lg"
              />
              <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
              <p className="text-blue-600 font-medium">{member.position}</p>
              <p className="text-gray-600 text-sm">{member.specialization}</p>
              <p className="text-gray-500 text-sm">{member.experience} experience</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Address</p>
                <p className="text-gray-600">
                  123 Healthcare Avenue, Medical District, Kolkata - 700001
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Phone</p>
                <p className="text-gray-600">+91 98765 43210</p>
                <p className="text-gray-600">Emergency: +91 98765 43211</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Email</p>
                <p className="text-gray-600">info@gourabshospital.com</p>
                <p className="text-gray-600">emergency@gourabshospital.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-gray-900">Operating Hours</p>
                <p className="text-gray-600">24/7 Emergency Services</p>
                <p className="text-gray-600">OPD: 8:00 AM - 8:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Us?</h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <Award className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="font-medium text-gray-900">Accredited Excellence</p>
                <p className="text-gray-600 text-sm">
                  NABH accredited hospital with international standards
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Users className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="font-medium text-gray-900">Expert Medical Team</p>
                <p className="text-gray-600 text-sm">
                  Highly qualified doctors and medical professionals
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Heart className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="font-medium text-gray-900">Patient-Centered Care</p>
                <p className="text-gray-600 text-sm">
                  Compassionate care tailored to individual needs
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="font-medium text-gray-900">24/7 Emergency Services</p>
                <p className="text-gray-600 text-sm">Round-the-clock emergency and critical care</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
