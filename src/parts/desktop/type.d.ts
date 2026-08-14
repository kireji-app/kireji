declare interface IDesktop
 extends IPartsApp {

 // Subparts.
 readonly about: IAboutApp
 readonly icons?: IDesktopIcons
}

declare const Desktop: IDesktop
type Desktop = T