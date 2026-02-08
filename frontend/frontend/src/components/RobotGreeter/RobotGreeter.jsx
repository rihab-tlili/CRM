import { useState, useEffect } from 'react';
import { FaRobot } from 'react-icons/fa';
import styled, { keyframes } from 'styled-components';
import './RobotGreeter.css';

const wave = keyframes`
  0% { transform: rotate(0deg); }
  25% { transform: rotate(-20deg); }
  50% { transform: rotate(0deg); }
  75% { transform: rotate(20deg); }
  100% { transform: rotate(0deg); }
`;

const RobotContainer = styled.div`
  position: fixed;
  bottom: 20px;
  right: 20px;
  cursor: pointer;
  z-index: 1000;
`;

const RobotIcon = styled(FaRobot)`
  font-size: 3rem;
  color: #007bff;
  transition: transform 0.3s;

  &:hover {
    transform: scale(1.1);
  }
`;

const Arm = styled.div`
  position: absolute;
  right: -10px;
  top: 15px;
  width: 15px;
  height: 5px;
  background: #007bff;
  transform-origin: left center;
  animation: ${wave} 1s infinite;
`;

function RobotGreeter() {
  const [isWaving, setIsWaving] = useState(false);

  useEffect(() => {
    setIsWaving(true);
  }, []);

  return (
    <RobotContainer title="Robot waving!">
      <RobotIcon />
      {isWaving && <Arm />}
      {isWaving && (
        <div className="robot-speech-bubble">
          Hello! 👋
        </div>
      )}
    </RobotContainer>
  );
}

export default RobotGreeter;