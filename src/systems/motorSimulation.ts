export interface MotorState {
  id: 'A' | 'B';
  targetVoltage: number;
  currentOutput: number;
  rpm: number;
  heat: number;
  overloaded: boolean;
}

export function createMotor(id: 'A' | 'B'): MotorState {
  return {
    id,
    targetVoltage: 50,
    currentOutput: 50,
    rpm: 0,
    heat: 0,
    overloaded: false,
  };
}

/**
 * Updates an individual electromagnetic coil motor with realistic lag,
 * thermal accumulation under high load, and smooth cooling.
 */
export function updateMotor(
  motor: MotorState,
  voltage: number,
  dt: number,
  overloadThreshold: number = 92,
): void {
  motor.targetVoltage = Math.max(0, voltage);
  const responseRate = 7.5;
  motor.currentOutput += (motor.targetVoltage - motor.currentOutput) * Math.min(1, responseRate * dt);
  motor.rpm = motor.currentOutput * 18;
  motor.overloaded = motor.currentOutput >= overloadThreshold;

  if (motor.overloaded) {
    motor.heat = Math.min(1, motor.heat + 0.36 * dt);
  } else {
    motor.heat = Math.max(0, motor.heat - 0.22 * dt);
  }
}
