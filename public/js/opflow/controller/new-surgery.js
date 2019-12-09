/**
 * /new-surgery.html page.
 */
define(['jquery',
    'moment',
    'datepicker',
    'select2',
    'handlebars',
    'lodash',
    'opflow/controller/new-surgery-partial'],
    function ($, moment, datepicker, select2, hbr, lodash, newSurgeryPartial) {

        var init = function () {
            newSurgeryPartial.init();
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });