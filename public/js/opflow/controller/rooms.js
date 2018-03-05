/**
 * /rooms.html page.
 */
define([
    'jquery',
    'opflow/model/rooms',
    'handlebars',
    'text!opflow/view/room-list/app-content-header.html',
    'text!opflow/view/room-list/list.html'
], function($, rooms, hbr, headerTemplate, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));

        // Asynchronouly load rooms from the api
        rooms.find(function(data) {

            var context = { rooms: data };
            var compiledListTemplate = hbr.compile(listTemplate);
            $('#rooms-list-target').html(compiledListTemplate(context));

        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});