 /**
 * /cases.html page.
 */
define(['jquery',
        'handlebars',
        'lodash',
        'moment',
        'datepicker',
        'text!opflow/view/home/default-link-template.html',
        'text!opflow/view/home/vendor-link-template.html'],
    function (
        $,
        hbr,
        lodash,
        moment,
        datepicker,
        defaultLinkTemplate,
        vendorLinkTemplate
        ) {

        var compiledDefault = hbr.compile(defaultLinkTemplate);
        var compiledVendor = hbr.compile(vendorLinkTemplate);

        //will be used to trace the date along
        var showDate = new Date();
        
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            initPage();
        };

        var initPage = function() {

            // vendor has special view
            if (OpFlow.AuthorizedUser.RoleID == 10) {
                $('#link-pnl').html(compiledVendor());
            } else {
                $('#link-pnl').html(compiledDefault());
            }
        };
        
        // Initialize the page.
        init();

        // Public API
        return {};
    });