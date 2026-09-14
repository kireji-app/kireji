declare interface ITerminalApp
 extends IApp<IDesktop, IPartAny> {

 // Components.
 /** The part referencing the current directory the user is occupying in the terminal. The subject of this reference determines the `this` argument within the terminal command. */
 readonly directory: ITerminalDirectory
}

declare const Terminal: ITerminalApp
type Terminal = T