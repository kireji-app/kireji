declare interface IDesktop
 extends IPartsApp {

 // Subparts.
 readonly about: IAboutApp
 readonly icons?: IDesktopIcons
 readonly terminal: ITerminalApp
}

declare const Desktop: IDesktop
type Desktop = T