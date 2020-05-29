/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/item',
    'text!opflow/view/tray-admin/app-content-header.html',
    'text!opflow/view/tray-admin/list.html'],
    function ($, hbr, moment, datepicker, item, template, listTemplate) {
        /**
         * Initialize the page.
         * @return void
         */

        var compiledHeader = hbr.compile(template);
        var compiledList = hbr.compile(listTemplate);

        var init = function () {
            $('#content-app-heading').on('change', '#tray', loadTraySummary);

            refreshPage();
        };

        var refreshPage = function () {
            item.find('Tray', null, null, function (data) {
                $('#content-app-heading').html(compiledHeader(data));
            });            
        };

        var loadTraySummary = function () {
            var trayId = $('#tray').val();

            item.getTrayItems(trayId, function (data) {
                var context = {
                    Instruments: data
                };
                $('#tray-content-pnl').html(compiledList(context));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });