/**
 * /room.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/rooms',
    'text!opflow/view/room-setup-list/app-content-header.html',
    'text!opflow/view/room-setup-list/list.html'
], function($, hbr, rooms, headerTemplate, listTemplate) {

    /*******************************************************************************************************************
     * PRIVATE MEMBERS
     ******************************************************************************************************************/

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        // Asynchronouly load room setups from the api
        rooms.getSetups(1, function(data) {

            var context = { roomSetups: data, userSelect: false, opflow: OpFlow };
            var compiledListTemplate = hbr.compile(listTemplate);
            $('#room-setups-list-target').html(compiledListTemplate(context));
        });

        $('#room-setups-list-target').on('click', '.select-room-setup-btn', function() {
            alert('Not Implemented');
        });
        $('#create-room-setup-btn').on('click', function() {
            alert('Not Implemented');
        });
    };

    // Initialize the page.
    init();

    /*******************************************************************************************************************
     * PUBLIC MEMBERS
     ******************************************************************************************************************/

    // Public API
    return {
    };
});