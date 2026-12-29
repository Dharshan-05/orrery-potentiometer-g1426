export interface BeamState {
  /** Angle in radians. Negative = tilted left (Motor A low), positive = tilted right. */
  angle: number;
  angularVelocity: number;
  maxAngle: number;
  halfLength: number;
  damping: number;
  restoringStiffness: number;
}

export function createBeamState(options: Partial<BeamState> = {}): BeamState {
  return {
    angle: options.angle ?? 0,
    angularVelocity: options.angularVelocity ?? 0,
    maxAngle: options.maxAngle ?? (24 * Math.PI) / 180,
    halfLength: options.halfLength ?? 220,
    damping: options.damping ?? 2.8,
    restoringStiffness: options.restoringStiffness ?? 1.85,
  };
}

/**
 * Integrates rigid-body rotational motion of the brass balance beam under
 * motor torque, external disturbances, centering spring torque, and damping.
 */
export function updateBeamPhysics(
  beam: BeamState,
  motorTorque: number,
  externalTorque: number,
  dt: number,
): void {
  const restoringTorque = -beam.restoringStiffness * beam.angle;
  const dampingTorque = -beam.damping * beam.angularVelocity;
  const angularAcceleration = motorTorque + externalTorque + restoringTorque + dampingTorque;

  beam.angularVelocity += angularAcceleration * dt;
  beam.angle += beam.angularVelocity * dt;

  if (beam.angle > beam.maxAngle) {
    beam.angle = beam.maxAngle;
    if (beam.angularVelocity > 0) beam.angularVelocity *= -0.25;
  } else if (beam.angle < -beam.maxAngle) {
    beam.angle = -beam.maxAngle;
    if (beam.angularVelocity < 0) beam.angularVelocity *= -0.25;
  }
}

export function getBeamAngleDegrees(beam: BeamState): number {
  return (beam.angle * 180) / Math.PI;
}
