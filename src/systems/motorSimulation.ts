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

export interface DualMotorBank {
  motorA: MotorState;
  motorB: MotorState;
  netTorque: number;
}

export function createDualMotorBank(): DualMotorBank {
  return {
    motorA: createMotor('A'),
    motorB: createMotor('B'),
    netTorque: 0,
  };
}

/**
 * Computes opposing torque on the central balance beam.
 * When Motor A > Motor B, beam receives counter-clockwise (negative) torque.
 */
export function computeNetMotorTorque(
  motorAOutput: number,
  motorBOutput: number,
  gain: number = 0.042,
): number {
  return (motorBOutput - motorAOutput) * gain;
}

export function updateDualMotorBank(
  bank: DualMotorBank,
  motorAVoltage: number,
  motorBVoltage: number,
  dt: number,
  gain: number = 0.042,
): number {
  updateMotor(bank.motorA, motorAVoltage, dt);
  updateMotor(bank.motorB, motorBVoltage, dt);
  bank.netTorque = computeNetMotorTorque(bank.motorA.currentOutput, bank.motorB.currentOutput, gain);
  return bank.netTorque;
}
