import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('DouModelMgr')
export class DouModelMgr {
  private static _instance: DouModelMgr = null!;

  /** 获取单例。 */
  public static get instance(): DouModelMgr {
    if (this._instance == null) this._instance = new this();
    return this._instance;
  }
}


