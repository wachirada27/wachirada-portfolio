import React from 'react';
import { personalInfo } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <p>
          Made by <span>{personalInfo.fullName}</span>
        </p>
      </div>
    </footer>
  );
}
