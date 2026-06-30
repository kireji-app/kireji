declare interface IDebug
 extends IMatch<IDesktop, IBodyMode<IEra>>,
 IWebView {

 // Subparts.
 readonly hideDebug: IBodyMode<IDebug>
 readonly showDebug: IBodyMode<IDebug>
}

/** Toggles helper views for developers. */
declare const Debug: IDebug
type Debug = T