/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/schedule-dashboard/app-content-header.html',
    'text!opflow/view/schedule-dashboard/list.html',
    'opflow/model/communicator'
], function($, hbr, headerTemplate, listTemplate, communicator) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var headerContext = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(headerContext));

//        var listContext = {};
//        var compiledListTemplate = hbr.compile(listTemplate);
//        $('#flow-list-target').html(compiledListTemplate(listContext));
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});