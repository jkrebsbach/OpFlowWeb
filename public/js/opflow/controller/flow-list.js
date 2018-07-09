/**
 * /card-list.html page.
 */
define([
    'jquery',
    'opflow/model/flows',
    'handlebars',
    'text!opflow/view/flow-list/app-content-header.html',
    'text!opflow/view/flow-list/list.html'
], function($, flows, hbr, headerHtemplate, listTemplate) {

    /**
     * THIS PAGE HAS BEEN DEPRECATED
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        //var compiledHeader = hbr.compile(headerHtemplate);
        //var context = { opflow: OpFlow };

        //// Insert the compiled app-header-template into the DOM.
        //$('#content-app-heading').html(compiledHeader(context));

        //// Asynchronouly load flows from the api

        //flows.find(1, function(data) {
        //    var context = { flows: data, cardId: null };
        //    var compiledListTemplate = hbr.compile(listTemplate);
        //    $('#flow-list-target').html(compiledListTemplate(context));

        //});
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});