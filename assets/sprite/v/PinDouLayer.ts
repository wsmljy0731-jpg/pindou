import { _decorator, Component, EventTouch, Node, UITransform } from 'cc';
import { Dou } from './Dou';

const { ccclass, property } = _decorator;

@ccclass('PinDouLayer')
export class PinDouLayer extends Component {
  @property(Node)
  public boardBg: Node = null!;
  @property(Node)
  public storageTray: Node = null!;

  /** 统一监听棋盘点击。 */
  protected onEnable(): void {
    this.boardBg?.on(Node.EventType.TOUCH_END, this.onBoardTouchEnd, this);
  }

  /** 移除棋盘监听并还原拼豆位置。 */
  protected onDisable(): void {
    this.boardBg?.off(Node.EventType.TOUCH_END, this.onBoardTouchEnd, this);
    for (const cell of this.boardBg?.children ?? []) {
      for (const bead of cell.children) {
        bead.getComponent(Dou)?.resetFlight();
      }
    }
  }

  /** 点到拼豆时切换该拼豆，点到格子时切换格内拼豆。 */
  private onBoardTouchEnd(event: EventTouch): void {
    const location = event.getLocation();
    const cells = this.boardBg.children;
    for (let index = cells.length - 1; index >= 0; index--) {
      const cell = cells[index];
      if (!cell.activeInHierarchy) continue;

      const beads = cell.children;
      for (let beadIndex = beads.length - 1; beadIndex >= 0; beadIndex--) {
        const bead = beads[beadIndex];
        if (bead.activeInHierarchy && bead.getComponent(UITransform)?.hitTest(location, event.windowId)) {
          this.toggleBeads([bead]);
          return;
        }
      }

      if (cell.getComponent(UITransform)?.hitTest(location, event.windowId)) {
        this.toggleBeads(beads.filter(bead => bead.activeInHierarchy));
        return;
      }
    }
  }

  /** 记录原本未飞的目标，统一触发回落后再让这些目标起飞。 */
  private toggleBeads(nodes: Node[]): void {
    const beadsToLift = nodes.filter(node => !node.getComponent(Dou)?.isFlying);
    for (const cell of this.boardBg.children) {
      for (const node of cell.children) {
        node.getComponent(Dou)?.setFlying(false);
      }
    }

    for (const node of beadsToLift) {
      const bead = node.getComponent(Dou) ?? node.addComponent(Dou);
      bead.setFlying(true);
    }
  }
}
