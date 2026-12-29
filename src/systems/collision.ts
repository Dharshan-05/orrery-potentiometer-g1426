export interface CircleCollider {
  x: number;
  y: number;
  radius: number;
}

export interface RectCollider {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function checkCircleCollision(a: CircleCollider, b: CircleCollider): boolean {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const sumR = a.radius + b.radius;
  return dx * dx + dy * dy <= sumR * sumR;
}

export function checkCircleRectCollision(circle: CircleCollider, rect: RectCollider): boolean {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}

export function getCollisionOverlap(a: CircleCollider, b: CircleCollider): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dist = Math.hypot(dx, dy);
  return Math.max(0, a.radius + b.radius - dist);
}
