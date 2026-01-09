/**
 * @abstract
 * @class
 * @extends {HTMLElement}
 */

export class BaseElement extends HTMLElement {
    /**
     * @property
     * @type {string}
     */
    customStyles; 
    constructor(){
        super();

        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        const html = this.render() || "";
        this.shadowRoot.innerHTML = html;

        if(this.customStyles){
            const styleElement = document.createElement("style");
            styleElement.textContent = this.customStyles;

            this.shadowRoot.appendChild(styleElement);
        }
            console.log(this.customStyles);

        this.onInit();
    }

    /**
     * @abstract
    */
    onInit(){

    }

    disconnectedCallback(){
        this.onDestroy();
    }

    /**
     * @abstract
     */
    onDestroy(){

    }

    /**
     * @abstract
     * @returns {string} html
     */
    render(){}
}