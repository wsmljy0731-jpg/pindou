import { _decorator, Component, Node, tween, Tween, Vec3 } from 'cc';

@_decorator.ccclass('Dou')
export class Dou extends Component {
  private flying = false;
  private origin: Vec3 | null = null;
  private animation: Tween<Node> | null = null;

  /** 返回拼豆是否正在抬起或浮空。 */
  public get isFlying(): boolean {
    return this.flying;
  }

  /** 设置飞行状态并播放对应动画。 */
  public setFlying(flying: boolean): void {
    if (this.flying === flying) return;

    this.flying = flying;
    this.animation?.stop();
    const origin = this.origin ?? this.node.position.clone();
    this.origin = origin;
    if (!flying) {
      this.animation = tween(this.node)
        .to(0.16, { position: origin }, { easing: 'quadIn' })
        .call(() => {
          // 回落后允许下次抬起时重新记录原位。
          this.origin = null;
          this.animation = null;
        })
        .start();
      return;
    }

    const lifted = new Vec3(origin.x, origin.y + 18, origin.z);
    const high = new Vec3(origin.x, origin.y + 24, origin.z);
    this.animation = tween(this.node)
      .to(0.18, { position: lifted }, { easing: 'quadOut' })
      .repeatForever(
        tween<Node>()
          .to(0.55, { position: high }, { easing: 'sineInOut' })
          .to(0.55, { position: lifted }, { easing: 'sineInOut' }),
      )
      .start();
  }

  /** 停止动画并立即恢复原位。 */
  public resetFlight(): void {
    this.animation?.stop();
    if (this.origin) this.node.setPosition(this.origin);
    this.animation = null;
    this.origin = null;
    this.flying = false;
  }

  /** 拼豆停用时清除动画与飞行状态。 */
  protected onDisable(): void {
    this.resetFlight();
  }
}
