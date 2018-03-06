/**
 * /cards.html page.
 */
define(['jquery', 'opflow/model/communicator', 'handlebars', 'text!opflow/view/communicator/app-content-header.html'], function($, communicator, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        console.log("hi");
        
        $(".list-group-item").click(function(){
                if($(this).children("span").hasClass("pull-right icon-arrow-right")){
                    $(this).children("span").removeClass("pull-right icon-arrow-right").addClass("pull-right icon-arrow-down");
                }
                else{
                    $(this).children("span").removeClass("pull-right icon-arrow-down").addClass("pull-right icon-arrow-right");
                }
                $(this).next(".panelly").slideToggle(function(){
                    var check = $(this).is(':hidden');
                    if (check) {
                        console.log('up');
                    } else {
                        console.log('down');
                    }
                });
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};

});