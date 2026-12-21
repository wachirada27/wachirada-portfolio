import React from 'react';
import { personalInfo } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <p>
          <span>WASHI</span> - {personalInfo.fullName}
        </p>
      </div>
    </footer>
  );
}
